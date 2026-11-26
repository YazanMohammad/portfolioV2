import { useEffect, useRef, useState } from "react";

export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => typeof matchMedia !== "undefined" && matchMedia(query).matches);
  useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const media = matchMedia(query);
    const update = () => setMatches(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

const paths = {
  underline: "M4 23 C29 16 55 25 83 19 S136 17 163 21 S199 16 216 19 M16 28 C64 24 123 30 202 25",
  circle: "M16 16 C36 0 90 3 109 18 C128 38 98 49 60 47 C18 48 -1 34 9 19 C21 3 72 0 103 13",
  arrow: "M8 8 C56 7 31 53 71 55 C99 58 98 30 123 37 C137 40 148 63 157 85 M135 73 L158 88 L162 61",
};
export function HandStroke({ kind }: { kind: keyof typeof paths }) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const ref = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(reduced);
  useEffect(() => {
    if (reduced || typeof IntersectionObserver === "undefined") { setDrawn(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setDrawn(true); observer.disconnect(); }
    }, { threshold: .2 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);
  return <svg ref={ref} className={`hand-stroke hand-stroke--${kind}`} data-drawn={drawn || reduced} viewBox={kind === "underline" ? "0 0 220 34" : kind === "circle" ? "0 0 120 52" : "0 0 175 100"} aria-hidden="true"><path pathLength="1" d={paths[kind]} /></svg>;
}
