import Link from "next/link";
import { Bookmark, BookOpen, BookOpenText, Box, Cherry, ChevronRight, CircleDot, DoorClosed, Droplet, HandHeart, Lamp, Landmark, Leaf, MessageSquare, Moon, Star, type LucideIcon } from "lucide-react";
import type { Scene } from "./Art";

// each picture scene gets a matching line icon, so section cards look like the ones on Home
const ICON: Record<Scene, LucideIcon> = { mosque: Landmark, lantern: Lamp, beads: CircleDot, kaaba: Box, book: BookOpen, dates: Cherry, arch: DoorClosed, moon: Moon, drop: Droplet, leaf: Leaf, star: Star, hands: HandHeart, mushaf: BookOpenText, chat: MessageSquare, bookmark: Bookmark };

/** Section card: icon, title and an arrow, linking to a page. */
export default function ImageTile({ href, scene, title, sub }: { href: string; img?: string; scene?: Scene; hue?: number; title: string; sub?: string; ratio?: string; className?: string; enterDelay?: number }) {
  const Icon = scene ? ICON[scene] : BookOpen;
  return (
    <Link href={href} className="nav-card wrap">
      <span className="nav-ic"><Icon size={26} strokeWidth={1.5} aria-hidden /></span>
      <span style={{ display: "grid", gap: 2, minWidth: 0 }}>{title}{sub && <small className="muted">{sub}</small>}</span>
      <ChevronRight size={18} className="nav-go" aria-hidden />
    </Link>
  );
}
