import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SettingsInput, colourKeys, toggleKeys, themeDefaults, contrastPairs, hexColour, longCopyKeys, type AdminSettings, type SiteTheme } from "@shared/settings";
import { siteCopy } from "@/content/copy";
import { apiGet, apiSend, ApiRequestError } from "@/lib/api";
import { SaveBar } from "@/components/admin/form/SaveBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function flatten(value: object, prefix = ""): Record<string,string> {
 return Object.assign({}, ...Object.entries(value).map(([key,item]) => typeof item === "string" ? {[prefix+key]:item} : flatten(item,prefix+key+".")));
}
function nest(value: Record<string,string>) {
 const root: Record<string,unknown> = {};
 for (const [path,text] of Object.entries(value)) {const keys=path.split(".");let target=root;keys.slice(0,-1).forEach(key=>{target[key] ??= {};target=target[key] as Record<string,unknown>;});target[keys.at(-1)!]=text;}
 return root;
}
const groups: [string,string[]][] = [
 ["Hero",["hero."]], ["Work",["work."]], ["Experience",["timeline.","dates."]], ["Skills",["skills."]], ["About",["about."]], ["Contact",["contact."]], ["Project page",["project."]], ["404",["notFound."]], ["Footer",["footer."]], ["Accessibility labels",["skipLink","menuLabel","menuOpen","menuClose","mainNavLabel","nav."]], ["Meta defaults",["meta."]],
];
const defaults = flatten(siteCopy);
export function SettingsEditor({mode}:{mode:"copy"|"theme"}) {
 const client = useQueryClient();
 const query = useQuery({queryKey:["admin","settings"],queryFn:()=>apiGet<AdminSettings>("/api/admin/settings"),retry:false});
 const [draft,setDraft] = useState<Record<string,string|boolean>>({});
 const [baseline,setBaseline] = useState<Record<string,string|boolean>>({});
 const [errors,setErrors] = useState<Record<string,string>>({});
 const [formError,setFormError] = useState<string|null>(null);
 const [saving,setSaving] = useState(false);
 const dirty = JSON.stringify(draft)!==JSON.stringify(baseline);
 const latest = useRef(draft);latest.current=draft;
 const toDraft = (settings:AdminSettings):Record<string,string|boolean> => mode === "copy" ? Object.fromEntries(Object.keys(defaults).map(key=>[key,flatten(settings.copy)[key] ?? ""])) : {...themeDefaults,...settings.theme};
 useEffect(()=>{if(query.data && !dirty && !saving){const value=toDraft(query.data);setDraft(value);setBaseline(value);}},[query.data]); // preserve local edits during refetch
 const change=(key:string,value:string|boolean)=>{setDraft(old=>({...old,[key]:value}));setErrors(old=>({...old,[`${mode}.${key}`]:""}));};
 const theme = {...themeDefaults,...draft} as SiteTheme;
 const validHex = colourKeys.every(key=>hexColour.safeParse(theme[key]).success);
 const pairs = validHex ? contrastPairs(theme) : [];
 const invalid = mode === "theme" && (!validHex || pairs.some(pair=>pair.ratio<4.5));
 async function save() {
  if(saving || invalid || !dirty)return;
  const submitted={...latest.current};
  const body=mode==="copy" ? {copy:nest(submitted as Record<string,string>)} : {theme:submitted};
  const validation=SettingsInput.safeParse(body);
  if(!validation.success){setErrors(Object.fromEntries(validation.error.issues.map(issue=>[issue.path.join("."),issue.message])));return;}
  setSaving(true);setErrors({});setFormError(null);
  try {
   const saved=await apiSend<AdminSettings>("PUT","/api/admin/settings",validation.data);
   const base=toDraft(saved);
   const later=Object.fromEntries(Object.entries(latest.current).filter(([key,value])=>value!==submitted[key]));
   setBaseline(base);setDraft({...base,...later});client.setQueryData(["admin","settings"],saved);
   void client.invalidateQueries({queryKey:["admin","summary"]});void client.invalidateQueries({queryKey:["content"]});toast.success("Saved");
  }catch(error){if(error instanceof ApiRequestError){setErrors(error.fields ?? {});setFormError(error.message);}else setFormError("Could not save. Try again.");}
  finally{setSaving(false);}
 }
 if(query.isPending)return <p>Loading…</p>;
 if(!query.data)return <p role="alert">Could not load settings. Reload the page to try again.</p>;
 const errorFor=(key:string)=>errors[`${mode}.${key}`];
 const field=(key:string,placeholder:string)=>{
  const Component=longCopyKeys.has(key.split(".").at(-1)!) ? Textarea : Input;
  return <div className="space-y-1" key={key}><label htmlFor={key} className="text-sm font-medium">{key}</label><div className="flex items-start gap-2"><Component id={key} value={String(draft[key] ?? "")} placeholder={placeholder} maxLength={longCopyKeys.has(key.split(".").at(-1)!)?1000:300} aria-invalid={!!errorFor(key)} aria-describedby={`${key}-error`} disabled={saving} onChange={event=>change(key,event.target.value)}/><Button type="button" variant="outline" disabled={saving} onClick={()=>change(key,"")}>Reset</Button></div><p id={`${key}-error`} className="text-destructive">{errorFor(key)}</p></div>;
 };
 return <div className="max-w-4xl space-y-5"><h1 className="text-xl font-semibold">{mode==="copy"?"Site text":"Look"}</h1>
 {query.isError && <p role="alert">Could not refresh. Your edits are still here.</p>}
 <form onSubmit={event=>{event.preventDefault();void save();}} className="space-y-5">
 {mode==="copy" ? groups.map(([name,prefixes])=><fieldset className="space-y-3 rounded-md border p-4" key={name}><legend>{name}</legend><Button type="button" variant="outline" disabled={saving} onClick={()=>setDraft(old=>({...old,...Object.fromEntries(Object.keys(defaults).filter(key=>prefixes.some(prefix=>key===prefix||key.startsWith(prefix))).map(key=>[key,""]))}))}>Reset {name}</Button>{Object.entries(defaults).filter(([key])=>prefixes.some(prefix=>key===prefix||key.startsWith(prefix))).map(([key,value])=>field(key,value))}</fieldset>) : <>
 <fieldset className="space-y-3 rounded-md border p-4"><legend>Colours</legend>{colourKeys.map(key=><div key={key}><label htmlFor={`${key}-hex`}>{key} hex</label><div className="flex gap-2"><input type="color" aria-label={`${key} colour`} value={hexColour.safeParse(theme[key]).success?theme[key]:themeDefaults[key]} disabled={saving} onChange={event=>change(key,event.target.value)}/><Input id={`${key}-hex`} value={String(draft[key]??themeDefaults[key])} aria-invalid={!!errorFor(key)} aria-describedby={`${key}-error`} disabled={saving} onChange={event=>change(key,event.target.value)}/></div><p id={`${key}-error`} className="text-destructive">{errorFor(key)}</p></div>)}
 <div aria-live="polite">{!validHex && <p>Use six-digit hex colours.</p>}{pairs.map(pair=><p key={pair.foreground+pair.background}>{pair.foreground}/{pair.background}: {pair.ratio.toFixed(2)}:1 — {pair.ratio>=4.5?"Pass":"Fail"}</p>)}</div></fieldset>
 <fieldset className="space-y-3 rounded-md border p-4"><legend>Effects</legend>{toggleKeys.map(key=><label key={key} className="flex gap-2"><input type="checkbox" checked={Boolean(draft[key]??themeDefaults[key])} disabled={saving} onChange={event=>change(key,event.target.checked)}/>{key}</label>)}<label className="block">Hero shape<select className="ml-3 rounded border bg-background p-2" value={String(draft.heroShape??themeDefaults.heroShape)} disabled={saving} onChange={event=>change("heroShape",event.target.value)}><option value="sphere">Sphere</option><option value="ring">Ring</option><option value="halfDisc">Half disc</option></select></label><label htmlFor="highlightWord">Highlight word</label><Input id="highlightWord" value={String(draft.highlightWord??themeDefaults.highlightWord)} maxLength={40} disabled={saving} onChange={event=>change("highlightWord",event.target.value)}/><p className="text-destructive">{errorFor("highlightWord")}</p></fieldset>
 <Button type="button" variant="outline" disabled={saving} onClick={()=>setDraft({...themeDefaults})}>Reset look</Button>
 <div aria-label="Look preview" className="space-y-3 rounded border p-6" style={validHex?{background:hexColour.parse(theme.bg),color:hexColour.parse(theme.text),borderColor:hexColour.parse(theme.line)} as CSSProperties:undefined}><p>Text on background</p><p style={validHex?{color:hexColour.parse(theme.muted)}:undefined}>Muted text</p><p className="p-3" style={validHex?{background:hexColour.parse(theme.surface)}:undefined}>Surface</p><p className="p-3" style={validHex?{background:hexColour.parse(theme.accent),color:hexColour.parse(theme.onAccent)}:undefined}>Accent</p></div>
 </>}
 <SaveBar formId={`settings-${mode}`} dirty={dirty} saving={saving} disabled={invalid} formError={formError} onSave={save} onDiscard={()=>{setDraft(baseline);setErrors({});setFormError(null);}}/>
 </form></div>;
}
