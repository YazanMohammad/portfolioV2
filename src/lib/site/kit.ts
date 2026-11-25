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
   and moments.mountAll(document.body) (a root other than `document` skips its cached promise, so a close
   rendered after a client-side navigation still mounts; each element mounts once). Call it after the React tree holding the markup is committed. */

type KitModule = { refresh?: () => void; mountAll?: (root?: ParentNode) => unknown };

declare global {
  interface Window {
    __kit?: { modules: KitModule[]; errors: unknown[] };
  }
}

const ENTRY = "/kit-entry.js";
/* Why a script element and not import(): Vite's dev server rewrites every dynamic import in source, then refuses
   /assets/x.js?import (a /public file). `new Function("return import(url)")` dodged that but needs 'unsafe-eval',
   which the production CSP forbids. A <script type="module" src="/kit-entry.js"> is a plain request for the
   unchanged public file (dev and build), needs only script-src 'self', and the entry imports the kit modules. */

let loaded: Promise<KitModule[]> | null = null;
let warned = false;

function warnOnce(error: unknown) {
  if (warned) return;
  warned = true;
  console.warn("kit: a design-kit module failed", error);
}

function load(): Promise<KitModule[]> {
  loaded ??= new Promise<KitModule[]>((resolve) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = ENTRY;
    script.addEventListener("load", () => {
      /* the entry awaits its imports after this event; wait for its result */
      const started = Date.now();
      const poll = () => {
        const kit = window.__kit;
        if (kit) {
          kit.errors.forEach(warnOnce);
          resolve(kit.modules);
        } else if (Date.now() - started > 10000) {
          warnOnce(new Error("kit entry did not report"));
          resolve([]);
        } else setTimeout(poll, 25);
      };
      poll();
    });
    script.addEventListener("error", () => {
      warnOnce(new Error(`failed to load ${ENTRY}`));
      resolve([]);
    });
    document.head.appendChild(script);
  });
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
        m.mountAll?.(document.body);
      } catch (e) {
        warnOnce(e);
      }
    }
  } catch (e) {
    warnOnce(e);
  }
}
