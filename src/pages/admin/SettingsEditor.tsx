import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SettingsInput, toggleKeys, themeDefaults, derivePalette, contrastPairs, longCopyKeys, type AdminSettings, type SiteTheme } from "@shared/settings";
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
 ["Hero",["hero."]], ["Work",["work."]], ["Experience",["timeline.","dates."]], ["Skills",["skills."]], ["About",["about."]], ["Contact",["contact."]], ["Project page",["project."]], ["404",["notFound."]], ["Footer",["footer."]], ["Accessibility labels",["loading","skipLink","menuLabel","menuOpen","menuClose","mainNavLabel","nav."]], ["Meta defaults",["meta."]],
];
const defaults = flatten(siteCopy);
export function SettingsEditor({mode}:{mode:"copy"|"theme"}) {
 const client = useQueryClient();
 const query = useQuery({queryKey:["admin","settings"],queryFn:()=>apiGet<AdminSettings>("/api/admin/settings"),retry:false});
 const [draft,setDraft] = useState<Record<string,string|boolean|number>>({});
 const [baseline,setBaseline] = useState<Record<string,string|boolean|number>>({});
 const [errors,setErrors] = useState<Record<string,string>>({});
 const [formError,setFormError] = useState<string|null>(null);
 const [saving,setSaving] = useState(false);
 const dirty = JSON.stringify(draft)!==JSON.stringify(baseline);
 const latest = useRef(draft);latest.current=draft;
 const toDraft = (settings:AdminSettings):Record<string,string|boolean|number> => mode === "copy" ? Object.fromEntries(Object.keys(defaults).map(key=>[key,flatten(settings.copy)[key] ?? ""])) : {...themeDefaults,...settings.theme};
 useEffect(()=>{if(query.data && !dirty && !saving){const value=toDraft(query.data);setDraft(value);setBaseline(value);}},[query.data]); // preserve local edits during refetch
 const change=(key:string,value:string|boolean|number)=>{setDraft(old=>({...old,[key]:value}));setErrors(old=>({...old,[`${mode}.${key}`]:""}));};
 const theme = {...themeDefaults,...draft} as SiteTheme;
 const validTone = Number.isInteger(theme.hue) && theme.hue >= 0 && theme.hue <= 359;
 const palette = derivePalette(validTone ? theme.hue : themeDefaults.hue);
 const pairs = contrastPairs(palette);
 const invalid = mode === "theme" && !validTone;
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
 <fieldset className="space-y-3 rounded-md border p-4"><legend>Tone</legend>
 <label htmlFor="tone">Tone</label><input id="tone" className="w-full" type="range" min={0} max={359} step={1} value={Number(draft.hue??themeDefaults.hue)} aria-valuetext={`${theme.hue} degrees`} disabled={saving} onChange={event=>change("hue",Number(event.target.value))}/><output htmlFor="tone">{theme.hue}°</output>
 <p className="text-destructive">{errorFor("hue")}</p>
 <Button type="button" variant="outline" disabled={saving} onClick={()=>change("hue",themeDefaults.hue)}>Reset tone</Button>
 <div aria-live="polite">{pairs.map(pair=><p key={pair.foreground+pair.background}>{pair.foreground}/{pair.background}: {pair.ratio.toFixed(2)}:1 — Pass</p>)}</div>
 </fieldset>
 <fieldset className="space-y-3 rounded-md border p-4"><legend>Effects</legend>{toggleKeys.map(key=><label key={key} className="flex gap-2"><input type="checkbox" checked={Boolean(draft[key]??themeDefaults[key])} disabled={saving} onChange={event=>change(key,event.target.checked)}/>{key}</label>)}<label className="block">Hero shape<select className="ml-3 rounded border bg-background p-2" value={String(draft.heroShape??themeDefaults.heroShape)} disabled={saving} onChange={event=>change("heroShape",event.target.value)}><option value="sphere">Sphere</option><option value="ring">Ring</option><option value="halfDisc">Half disc</option></select></label><label htmlFor="highlightWord">Highlight word</label><Input id="highlightWord" value={String(draft.highlightWord??themeDefaults.highlightWord)} maxLength={40} disabled={saving} onChange={event=>change("highlightWord",event.target.value)}/><p className="text-destructive">{errorFor("highlightWord")}</p></fieldset>
 <Button type="button" variant="outline" disabled={saving} onClick={()=>setDraft({...themeDefaults})}>Reset look</Button>
 <div aria-label="Look preview" className="flex flex-wrap items-center gap-4 rounded border p-6" style={{background:palette.bg,color:palette.text,borderColor:palette.line} as CSSProperties}>
 <p className="p-3" style={{background:palette.accent,color:palette.onAccent}}>Accent</p>
 <p style={{color:palette.muted}}>Muted text</p>
 <div className="h-14 w-20" aria-label="Grid line sample" style={{backgroundColor:palette.surface,backgroundImage:`linear-gradient(to right, ${palette.line} 1px, transparent 1px), linear-gradient(to bottom, ${palette.line} 1px, transparent 1px)`,backgroundSize:"12px 12px"}}/>
 <svg width="70" height="70" viewBox="0 0 70 70" role="img" aria-label="Dither swatch">{Array.from({length:100},(_,index)=>{const x=index%10*7+3.5,y=Math.floor(index/10)*7+3.5,r=Math.hypot(x-35,y-35);return r<30?<circle key={index} cx={x} cy={y} r={.5+(1-r/30)*1.7} fill={palette.accent}/>:null;})}</svg>
 </div>
 </>}
 <SaveBar formId={`settings-${mode}`} dirty={dirty} saving={saving} disabled={invalid} formError={formError} onSave={save} onDiscard={()=>{setDraft(baseline);setErrors({});setFormError(null);}}/>
 </form></div>;
}
