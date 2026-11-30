"use client";
import { dayView } from "@/lib/prayer";

type Loc = Parameters<typeof dayView>[0];
type S = Parameters<typeof dayView>[1];
type T = { name: string; at: Date };

const DAY = 86400000;
const hms = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((x) => String(x).padStart(2, "0")).join(":"); };

/** The prayer we are in and the one coming, across midnight: last night's Isha before Fajr, tomorrow's Fajr after Isha. */
export function prayerWindow(loc: Loc, s: S, now: Date) {
  const today = dayView(loc, s, now).times;
  const all: T[] = [dayView(loc, s, new Date(now.getTime() - DAY)).times[4], ...today, dayView(loc, s, new Date(now.getTime() + DAY)).times[0]];
  const i = all.findIndex((t) => t.at > now); // always 1..6: yesterday's Isha is past, tomorrow's Fajr is ahead
  const prev = all[i - 1], next = all[i];
  return {
    prev, next,
    tomorrow: i === all.length - 1,
    later: all.slice(i + 1, all.length - 1), // the rest of today's prayers after the next one
    frac: (now.getTime() - prev.at.getTime()) / (next.at.getTime() - prev.at.getTime()),
    left: next.at.getTime() - now.getTime(),
  };
}

// 270° ring opening at the bottom; the arc fills from the last prayer to the next one
const C = 110, R = 84, START = 135, SWEEP = 270;
const pt = (deg: number) => [C + R * Math.cos((deg * Math.PI) / 180), C + R * Math.sin((deg * Math.PI) / 180)];
const arc = (f: number) => { const [x0, y0] = pt(START), [x1, y1] = pt(START + SWEEP * f); return `M ${x0} ${y0} A ${R} ${R} 0 ${SWEEP * f > 180 ? 1 : 0} 1 ${x1} ${y1}`; };

export default function PrayerRing({ loc, s, now }: { loc: Loc; s: S; now: Date }) {
  const w = prayerWindow(loc, s, now);
  const f = Math.min(1, Math.max(0.001, w.frac));
  const [dx, dy] = pt(START + SWEEP * f);
  const [lx, ly] = pt(START);
  const soon = w.left < 600000; // the last ten minutes before the adhan
  return (
    <div className="pring" role="img" aria-label={`Next prayer ${w.next.name}${w.tomorrow ? " tomorrow" : ""}, in ${hms(w.left)}`}>
      <div className="pring-dial">
        <svg viewBox="0 0 220 220" width="100%" height="100%" aria-hidden>
          <path d={arc(1)} className="pring-track" />
          <path d={arc(f)} className="pring-fill" />
          <circle cx={dx} cy={dy} r="9" className="pring-glow" />
          <circle cx={dx} cy={dy} r="5" className="pring-dot" />
          <circle cx={lx} cy={ly} r="5" className="pring-node" />
        </svg>
        <span className="pring-prev">{w.prev.name}</span>
        <div className="pring-mid">
          <b>{w.next.name}{w.tomorrow && <small> tomorrow</small>}</b>
          <span className={"pring-count" + (soon ? " count-soon" : "")}>{hms(w.left)}</span>
          <small>until the adhan</small>
        </div>
      </div>
      {w.later.length > 0 && (
        <ul className="pring-list">
          {w.later.map((t) => <li key={t.name}><i aria-hidden />{t.name}</li>)}
        </ul>
      )}
    </div>
  );
}
