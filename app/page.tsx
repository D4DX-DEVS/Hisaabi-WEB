"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, ChevronRight, MoonStar, Settings as Cog, Sun } from "lucide-react";
import { useAppearance } from "@/lib/appearance";
import PrayerRing from "@/components/PrayerRing";
import Banner from "@/components/Banner";
import { SECTION_SCENE } from "@/lib/images";
import { GROUPS } from "@/components/Shell";
import { usePrayerSettings } from "@/lib/prayer";
import { items, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { pick, useLang } from "@/lib/lang";

const hijri = (d: Date) => new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(d);

// the entrance plays once per browser session, so coming back to Home is instant
const introSeen = () => { try { return sessionStorage.getItem("hisaabi.intro") === "1"; } catch { return true; } };
const GREETING = "Assalamu alaikum";
type Quote = { text?: string; english?: string; malayalam?: string; urdu?: string };
const RISE = { hide: { opacity: 0, y: 14, filter: "blur(6px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } } };
const FRIDAY_KEY = "hisaabi.fridayQuote";
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Soft mosque silhouette behind the prayer ring, top right. */
function Mosque() {
  return (
    <svg className="home-mosque" viewBox="0 0 320 260" aria-hidden>
      <path d="M40 260V92l6-22 6 22v168zM268 260V92l6-22 6 22v168z" />
      <path d="M70 260V170h180v90z M98 170c0-46 28-72 62-88 34 16 62 42 62 88z" />
      <path d="M160 82v-22" strokeWidth="3" stroke="currentColor" />
      <circle cx="160" cy="56" r="5" />
      <path d="M0 260v-46c0-16 12-28 24-36 12 8 24 20 24 36v46zM272 260v-46c0-16 12-28 24-36 12 8 24 20 24 36v46z" />
      <g className="home-mosque-win"><path d="M96 260v-48a14 14 0 0 1 28 0v48zM146 260v-56a14 14 0 0 1 28 0v56zM196 260v-48a14 14 0 0 1 28 0v48z" /></g>
    </svg>
  );
}

/** Gentle hills along the bottom of Home. */
function Waves() {
  return (
    <svg className="home-waves" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden>
      <path d="M0 120C240 60 420 170 720 120s520-90 720-30v130H0z" />
      <path d="M0 170c260-60 520 40 760-10s460-50 680 0v60H0z" />
    </svg>
  );
}

export default function Home() {
  const [intro] = useState(() => !introSeen());
  useEffect(() => { try { sessionStorage.setItem("hisaabi.intro", "1"); } catch {} }, []);
  const { s, loc, err } = usePrayerSettings();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const tiles = GROUPS.flatMap((g) => g.items).filter(([h]) => SECTION_SCENE[h] && h !== "/saved");

  const { update } = useAppearance();
  const { lang } = useLang();
  // today's quote from the app (needs sign-in); signed-out visitors keep the greeting and verse below
  // like the app: on Fridays the Friday quote comes first, the daily quote is the fallback
  // the server hands out a random Friday quote on every call, so keep the first one for the rest of the day
  const day = ymd(now), isFri = now.getDay() === 5;
  const [kept, setKept] = useState<{ date: string; q: Quote } | null | undefined>(undefined);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
  useEffect(() => { try { setKept(JSON.parse(localStorage.getItem(FRIDAY_KEY) || "null")); } catch { setKept(null); } }, []);
  const keptQ = kept?.date === day ? kept.q : null;
  const fr = useApi<{ friday_quote?: Quote | null }>(isFri && kept !== undefined && !keptQ ? `/content/friday-quotes/today?date=${day}` : null);
  const fetched = fr.data?.friday_quote;
  useEffect(() => { if (fetched) try { localStorage.setItem(FRIDAY_KEY, JSON.stringify({ date: day, q: fetched })); } catch {} }, [fetched, day]);
  const dq = useApi<unknown>(`/content/daily-quotes?page=1&limit=1&date=${day}`);
  const daily = items<Quote>(dq.data, "daily_quotes")[0];
  // on Fridays wait for the Friday answer before falling back, so the daily quote never flashes first
  const fridayDone = !isFri || !!keptQ || (kept !== undefined && !fr.loading);
  const quote = keptQ || fetched || (fridayDone ? daily : undefined);
  const quoteText = quote && pick(lang, quote)?.trim();
  // signed in: hold the space until the quote arrives instead of flashing the greeting first
  const { token } = useAuth();
  const waiting = !!token && !quoteText && (!fridayDone || dq.loading);

  const dateRow = <p className="home-date"><CalendarDays size={18} aria-hidden /> {now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} - {hijri(now)}</p>;

  return (
    <>
      <Mosque />
      <div className="home-actions">
        <button type="button" className="icon-btn" onClick={(e) => {
          const mode = document.documentElement.dataset.theme === "light" ? "dark" : "light";
          const go = () => { document.documentElement.dataset.theme = mode; update({ mode }); };
          // the new theme spreads out in a circle from the button where the browser can animate it
          if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
          document.documentElement.style.setProperty("--vt-x", `${e.clientX}px`);
          document.documentElement.style.setProperty("--vt-y", `${e.clientY}px`);
          document.startViewTransition(go);
        }} aria-label="Switch light or dark theme" title="Light / dark">
          <Sun size={18} className="when-dark" aria-hidden /><MoonStar size={18} className="when-light" aria-hidden />
        </button>
        <Link href="/settings" className="icon-btn" aria-label="Settings" title="Settings"><Cog size={18} aria-hidden /></Link>
      </div>
      <section className="home-hero">
        {waiting ? <div style={{ minHeight: 300 }} aria-busy="true" /> : quote && quoteText ? (
          <motion.div initial="hide" animate="show" variants={{ show: { transition: { staggerChildren: 0.18 } } }}>
            <motion.div variants={RISE}>{dateRow}</motion.div>
            <motion.p variants={RISE} className="gold home-kicker">Today&apos;s quote</motion.p>
            {quote.text && <motion.p variants={RISE} className="ar" style={{ fontSize: "clamp(1.3rem, 1.9vw, 1.75rem)", lineHeight: 2.1, color: "var(--gold)", textAlign: "left", whiteSpace: "pre-line" }}>{quote.text.trim()}</motion.p>}
            <motion.p variants={RISE} className={"display" + (lang === "urdu" ? " ur" : "")} dir={lang === "urdu" ? "rtl" : undefined} style={{ fontSize: "clamp(1.3rem, 1.9vw, 1.8rem)", lineHeight: lang === "urdu" ? 2.2 : 1.3, color: "var(--ivory)", marginTop: 18 }}>{quoteText}</motion.p>
            <motion.span variants={RISE} className="home-accent" />
          </motion.div>
        ) : (
          <div>
            {dateRow}
            <h1 className="display home-greet">
              {intro ? Array.from(GREETING).map((ch, i) => (
                <motion.span key={i} style={{ display: "inline-block", whiteSpace: "pre" }} initial={{ opacity: 0, y: "0.35em", filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 0.15 + i * 0.045, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>{ch}</motion.span>
              )) : GREETING}
            </h1>
            <p className="ar" style={{ fontSize: "2.2rem", color: "var(--gold)", marginTop: 18, textAlign: "left" }}>إِنَّ مَعَ الْعُسْرِ يُسْرًا</p>
            <p className="muted" style={{ fontStyle: "italic", fontSize: "1.05rem" }}>Indeed, with hardship comes ease. Quran 94:6</p>
            <span className="home-accent" />
          </div>
        )}
        <div style={{ display: "grid", placeItems: "center" }}>
          {loc ? <PrayerRing loc={loc} s={s} now={now} /> : (
            <Link href="/prayer" className="card" style={{ textAlign: "center", maxWidth: 320 }}>
              <b className="display" style={{ fontSize: "1.5rem" }}>See today&apos;s prayer times</b>
              <p className="muted" style={{ marginTop: 6 }}>{err || "Allow location, or enter coordinates."}</p>
            </Link>
          )}
        </div>
      </section>

      <Banner />

      {/* phones: small icon cards, three across, like the app's More screen */}
      <div className="icon-grid">
        {tiles.map(([href, Icon, label], i) => (
          <Link key={href} href={href} className="icon-card" style={intro ? { animation: `icon-rise 0.7s var(--ease) ${2.1 + Math.min(i, 14) * 0.04}s both` } : undefined}>
            <span className="icon-box"><Icon size={24} strokeWidth={1.6} /></span>
            <span className="icon-label">{label}</span>
          </Link>
        ))}
      </div>

      <div className="grid tiles-desktop nav-cards">
        {tiles.map(([href, Icon, label]) => (
          <Link key={href} href={href} className="nav-card">
            <span className="nav-ic"><Icon size={26} strokeWidth={1.5} aria-hidden /></span>
            <span>{label}</span>
            <ChevronRight size={18} className="nav-go" aria-hidden />
          </Link>
        ))}
      </div>
      <Waves />
    </>
  );
}
