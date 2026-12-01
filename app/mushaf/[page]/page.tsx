"use client";
import Title from "@/components/Title";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, ChevronLeft, ChevronRight } from "lucide-react";
import { useMushafMarks } from "@/lib/mushafMarks";
import { loadBsml, loadPageFont, familyFor, type MushafPage } from "@/lib/mushaf";

const QURAN_API = process.env.NEXT_PUBLIC_QURAN_API_URL;
const RECITER = process.env.NEXT_PUBLIC_QURAN_RECITER_ID;

// reader text size: a multiplier on the card width (the verses scale with it); the choice is kept in this browser
const SIZES = [0.8, 0.9, 1, 1.15, 1.3, 1.5];
const SIZE_KEY = "hisaabi.mushaf.size";

// the page template remounts this screen on every navigation, so the last page shown lives outside it
let shown = 0;

type Surah = { id: number; nameMal: string; startPage: number; glyph?: string; ayas?: number; makki?: boolean };
type State = { page: number; data?: MushafPage; fontOk?: boolean; dir: 1 | 0 | -1 };

export default function MushafReader() {
  const n = Math.min(604, Math.max(1, Number(useParams<{ page: string }>().page) || 1));
  const router = useRouter();
  const [st, setSt] = useState<State | null>(null);
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [jump, setJump] = useState("");
  const { marks, toggle } = useMushafMarks();
  const marked = marks.includes(n);
  const pageRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(() => { try { const v = Number(localStorage.getItem(SIZE_KEY)); return SIZES.includes(v) ? v : 1; } catch { return 1; } });
  const [maxed, setMaxed] = useState(false); // on a phone the card already fills the screen, so there is nothing to grow into
  const resize = (v: number) => { setSize(v); try { localStorage.setItem(SIZE_KEY, String(v)); } catch {} };
  useEffect(() => {
    const parent = colRef.current?.parentElement;
    if (!parent) return;
    // same width rule as the stylesheet: does the next size up actually make the card wider?
    const width = (z: number) => Math.min(560 * z, parent.clientWidth * Math.min(z, 1));
    const check = () => { const next = SIZES[SIZES.indexOf(size) + 1]; setMaxed(next === undefined || width(next) <= width(size) + 1); };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [size]);

  useEffect(() => { fetch("/data/surahs.json").then((r) => r.json()).then(setSurahs); }, []);
  useEffect(() => {
    let live = true;
    try { localStorage.setItem("hisaabi.mushaf.page", String(n)); } catch {}
    (async () => {
      const data: MushafPage = await (await fetch(`/data/mushaf/${n}.json`)).json();
      let fontOk = true;
      try { await Promise.all([loadBsml(), loadPageFont(n)]); } catch { fontOk = false; }
      // turning forward slides in from the left, since the Quran reads right to left
      if (live) { const dir = !shown ? 0 : n > shown ? -1 : 1; shown = n; setSt({ page: n, data, fontOk, dir }); }
    })();
    // warm the next page's font so turning the page is instant
    if (n < 604) loadPageFont(n + 1).catch(() => {});
    return () => { live = false; };
  }, [n]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT") return;
      // the Quran reads right to left, so the left arrow goes forward
      if (e.key === "ArrowLeft" && n < 604) router.push(`/mushaf/${n + 1}`);
      if (e.key === "ArrowRight" && n > 1) router.push(`/mushaf/${n - 1}`);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [n, router]);

  const ready = st?.page === n ? st : null;
  // like the app: lines keep their natural word spacing, and the type is sized so the widest line fills the page width (pages 1 and 2 stay a little smaller, centred)
  useLayoutEffect(() => {
    const box = pageRef.current;
    if (!box || !ready?.fontOk) return;
    box.style.setProperty("--mfs", "1");
    let k = Infinity;
    box.querySelectorAll<HTMLElement>(".m-line").forEach((l) => {
      const natural = Array.from(l.children).reduce((w, c) => w + c.getBoundingClientRect().width, 0);
      if (natural > 0) k = Math.min(k, l.clientWidth / natural);
    });
    if (Number.isFinite(k)) box.style.setProperty("--mfs", String(Math.min(n <= 2 ? 1.15 : 1.4, Math.max(0.7, k * 0.995))));
  }, [ready, n]);
  // a surah that begins partway down the page owns the heading, otherwise the surah the page opens in
  const headSura = ready?.data?.lines.find((l) => l.l === -1)?.s ?? ready?.data?.sura;
  const sura = surahs.find((s) => s.id === headSura);
  const family = familyFor(n);

  // chapter recitation for the surah this page belongs to
  const suraId = headSura;
  const [audioFor, setAudioFor] = useState<{ sura: number; url: string } | null>(null);
  useEffect(() => {
    if (!suraId) return;
    fetch(`${QURAN_API}/chapter_recitations/${RECITER}/${suraId}`).then((r) => r.json()).then((j) => setAudioFor({ sura: suraId, url: j.audio_file?.audio_url ?? "" })).catch(() => {});
  }, [suraId]);
  const audio = audioFor?.sura === suraId ? audioFor?.url : "";

  return (
    <div className="m-col" ref={colRef} style={{ "--msz": size } as React.CSSProperties}>
      <Title text={`${sura?.nameMal ?? "Quran"} · page ${n}`} />
      <div className="row" style={{ marginBottom: 16, flexWrap: "wrap" }}>
        <div>
          <h1 className="h1 m-title">{sura?.nameMal ?? "Quran"}</h1>
          <p className="muted">Page {n} of 604{ready?.data && n <= 2 ? `, Juz ${ready.data.juz}` : ""}</p>
        </div>
        <div className="mushaf-tools">
          <div className="m-size" role="group" aria-label="Text size">
            <button type="button" className="btn ghost sm" aria-label="Smaller text" disabled={size <= SIZES[0]} onClick={() => resize(SIZES[SIZES.indexOf(size) - 1])}>A−</button>
            <button type="button" className="btn ghost sm" aria-label="Larger text" disabled={size >= SIZES[SIZES.length - 1] || maxed} onClick={() => resize(SIZES[SIZES.indexOf(size) + 1])}>A+</button>
          </div>
          <select className="inp" aria-label="Go to surah" value="" onChange={(e) => { const s = surahs.find((x) => x.id === Number(e.target.value)); if (s) router.push(`/mushaf/${s.startPage}`); }}>
            <option value="">Go to surah</option>
            {surahs.map((s) => <option key={s.id} value={s.id}>{s.id}. {s.nameMal}</option>)}
          </select>
          <button type="button" className={"btn" + (marked ? "" : " ghost")} aria-pressed={marked} onClick={() => toggle(n)}><Bookmark size={16} fill={marked ? "currentColor" : "none"} /> <span className="bm-label">{marked ? "Bookmarked" : "Bookmark"}</span></button>
          {marks.length > 0 && (
            <select className="inp" aria-label="Bookmarked pages" value="" onChange={(e) => e.target.value && router.push(`/mushaf/${e.target.value}`)}>
              <option value="">Bookmarks ({marks.length})</option>
              {marks.map((m) => <option key={m} value={m}>Page {m}</option>)}
            </select>
          )}
          <form onSubmit={(e) => { e.preventDefault(); const p = Number(jump); if (p >= 1 && p <= 604) { router.push(`/mushaf/${p}`); setJump(""); } }} className="page-jump">
            <input className="inp" aria-label="Go to page" inputMode="numeric" placeholder="Page" value={jump} onChange={(e) => setJump(e.target.value.replace(/\D/g, ""))} />
          </form>
        </div>
      </div>

      {audio && <audio controls src={audio} aria-label="Recitation of this surah" className="m-audio" />}

      <motion.div key={ready ? `p${n}` : "loading"} ref={pageRef} className="mushaf" style={{ containerType: "inline-size" }} initial={{ opacity: 0, x: ready ? ready.dir * 36 : 0 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        {!ready && <p className="muted" style={{ textAlign: "center", padding: 60 }}>Loading page {n}…</p>}
        {ready && !ready.fontOk && (
          <p style={{ textAlign: "center", padding: 40 }}>
            This page&apos;s font couldn&apos;t be loaded. Check your connection and reload, or <Link href="/quran" className="gold">read by surah</Link>.
          </p>
        )}
        {ready?.fontOk && n > 2 && (
          <div className="m-top">
            <span>Juz {ready.data?.juz}</span>
            <span style={{ fontFamily: "QCF_BSML" }}>{sura?.glyph}</span>
          </div>
        )}
        {ready?.fontOk && <div className={"m-rows" + (n > 2 ? " full" : "")}>{ready.data?.lines.map((ln, i) => {
          if (ln.l <= 0) return (
            <div key={i} className={ln.l === -1 ? "m-head" : "m-bism"} style={{ fontFamily: "QCF_BSML" }}>
              {ln.l === -1 && (() => { const h = surahs.find((x) => x.id === ln.s); return h?.ayas ? <span className="m-meta"><span>{h.ayas} ayahs</span><span>{h.makki ? "Makkiyah" : "Madaniyah"}</span></span> : null; })()}
              {ln.t}
            </div>
          );
          return (
            <div key={i} className="m-line" style={{ fontFamily: family }}>
              {Array.from(ln.t).map((g, k) => <span key={k}>{g}</span>)}
            </div>
          );
        })}</div>}
      </motion.div>

      <div className="row" style={{ marginTop: 20 }}>
        <Link className={"btn ghost" + (n >= 604 ? " off" : "")} href={`/mushaf/${Math.min(604, n + 1)}`} aria-label="Next page"><ChevronLeft size={16} /> Next</Link>
        <span className="muted">{n}</span>
        <Link className={"btn" + (n <= 1 ? " off" : "")} href={`/mushaf/${Math.max(1, n - 1)}`} aria-label="Previous page">Previous <ChevronRight size={16} /></Link>
      </div>
    </div>
  );
}
