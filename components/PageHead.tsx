"use client";
import { useEffect } from "react";
import type { Scene } from "./Art";
import ContentBar from "./ContentBar";

/** Sets the browser tab title for the current page. */
export function useTitle(title: string) {
  useEffect(() => {
    const want = title ? `${title} · Hisaabi` : "Hisaabi";
    const apply = () => { if (document.title !== want) document.title = want; };
    apply();
    // Next re-writes the <title> from the layout after hydration; put ours back
    const el = document.querySelector("title");
    const obs = el ? new MutationObserver(apply) : null;
    if (el) obs?.observe(el, { childList: true, characterData: true, subtree: true });
    return () => obs?.disconnect();
  }, [title]);
}

export default function PageHead({ title, sub, lang = false }: { title: string; sub?: string; scene?: Scene; lang?: boolean }) {
  useTitle(title);
  // same look as the Home hero: large serif title, quiet subtitle, short green line
  return (
    <>
      <header className="page-hero">
        <h1 className="display page-title">{title}</h1>
        {sub && <p className="muted page-sub">{sub}</p>}
        <span className="home-accent" />
      </header>
      {lang && <ContentBar />}
    </>
  );
}
