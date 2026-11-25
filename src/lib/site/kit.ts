/* Design-kit loader. The kit's modules are plain ES files in /assets (never edited, never bundled).

   init-once vs refresh (read from the module sources):
   - /assets/system.js        init-once. Self-runs on import (or DOMContentLoaded); binds nav, tabs, forms etc.
                              with no guard, so it is never called a second time. It also loads
                              moments/moments.js itself when a [data-moment] exists at that time.
   - /assets/layout/layout.js init-once. Self-runs on import; not documented as re-runnable.
   - /assets/motion/motion.js refresh. `refresh` (= init) is the documented re-run after the page adds markup.
   - /assets/moments/moments.js  the dealt moment (letters-assemble, mounted via [data-moment]) is mounted by
                              this module; `mountAll()` is idempotent (an element mounts once), so it is
                              the refresh for moments. The moment's own moment.js is not imported here.
   First call: import everything (the imports run the init-once modules). Later calls: motion.refresh()
   and moments.mountAll(). Call it after the React tree holding the markup is committed. */

type KitModule = { refresh?: () => void; mountAll?: (root?: ParentNode) => unknown };

const URLS = ["/assets/system.js", "/assets/layout/layout.js", "/assets/motion/motion.js", "/assets/moments/moments.js"];
/* Why not import(url) with @vite-ignore: Vite's dev server rewrites every dynamic import in source (the ignore
   comment only silences its warning), so the browser asks for /assets/x.js?import. Vite then refuses it
   ("This file is in /public ... should not be imported from source code") and shows the error overlay.
   A plain `import()` made inside a Function body is invisible to Vite, so the request stays a plain
   module request for the unchanged public file, in dev and in the built site alike. */
const nativeImport = new Function("url", "return import(url)") as (url: string) => Promise<KitModule>;

let loaded: Promise<KitModule[]> | null = null;
let warned = false;

function warnOnce(error: unknown) {
  if (warned) return;
  warned = true;
  console.warn("kit: a design-kit module failed", error);
}

function load(): Promise<KitModule[]> {
  loaded ??= Promise.all(
    URLS.map((url) => nativeImport(url).then((m) => m, (e) => (warnOnce(e), {} as KitModule))),
  );
  return loaded;
}

/** Enables or disables every kit stylesheet. Safe when none exist (tests, admin). */
export function setKitEnabled(on: boolean): void {
  document.querySelectorAll<HTMLLinkElement>("link[data-kit]").forEach((link) => {
    link.disabled = !on;
  });
}

let firstCall = true;

export async function refreshKit(): Promise<void> {
  try {
    const modules = await load();
    if (firstCall) {
      firstCall = false; // the imports just ran the init-once modules
      return;
    }
    for (const m of modules) {
      try {
        m.refresh?.();
        m.mountAll?.(document);
      } catch (e) {
        warnOnce(e);
      }
    }
  } catch (e) {
    warnOnce(e);
  }
}
