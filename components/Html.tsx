"use client";
import DOMPurify from "dompurify";
import { useLang } from "@/lib/lang";

/** Backend articles are admin-written HTML. It is sanitised before it is shown, and links open in a new tab. */
export default function Html({ html }: { html: string }) {
  const { lang } = useLang();
  // some entries are plain text with \n breaks, which HTML would collapse into one block
  if (!/<(p|br|div|ul|ol|h\d)\b/i.test(html)) html = html.trim().split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
  const clean = DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, ADD_ATTR: ["target"], FORBID_TAGS: ["style", "form", "input", "iframe"] })
    .replace(/<a /g, '<a target="_blank" rel="noopener noreferrer" ');
  return <div className={"prose" + (lang === "urdu" ? " ur" : "")} dir={lang === "urdu" ? "rtl" : undefined} dangerouslySetInnerHTML={{ __html: clean }} />;
}
