import React from "react";
import type { ReactNode } from "react";

/** **bold** and [text](link) inside one line. Links to our own pages stay on the site; mailto and https open normally. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index}>{m[1]}</strong>);
    else out.push(<a key={m.index} href={m[3]} className="font-medium text-pp-brand underline underline-offset-2">{m[2]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export interface LegalDoc {
  title: string;
  blocks: ReactNode[];
}

/**
 * Turns one of our policy files (docs/v2/*.md) into the page. It understands only what those files use: a # title,
 * ## and ### headings, paragraphs, - lists, **bold** and [links](...). The file stays the one source of the wording.
 */
export function renderLegal(source: string): LegalDoc {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  let title = "";
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];

  const flushPara = () => {
    if (para.length > 0) blocks.push(<p key={blocks.length} className="text-body-lg text-pp-ink">{inline(para.join(" "))}</p>);
    para = [];
  };
  const flushList = () => {
    if (list.length > 0) {
      blocks.push(
        <ul key={blocks.length} className="list-disc space-y-2 pl-6 text-body-lg text-pp-ink marker:text-pp-ink-muted">
          {list.map((item, i) => <li key={i}>{inline(item)}</li>)}
        </ul>,
      );
    }
    list = [];
  };

  for (const line of lines) {
    const text = line.trimEnd();
    if (text.startsWith("# ")) { flushPara(); flushList(); title = text.slice(2); continue; }
    if (text.startsWith("## ")) { flushPara(); flushList(); blocks.push(<h2 key={blocks.length} className="pt-4 font-display text-headline-md">{text.slice(3)}</h2>); continue; }
    if (text.startsWith("### ")) { flushPara(); flushList(); blocks.push(<h3 key={blocks.length} className="pt-2 text-title-md">{text.slice(4)}</h3>); continue; }
    if (text.startsWith("- ")) { flushPara(); list.push(text.slice(2)); continue; }
    if (text.trim() === "") { flushPara(); flushList(); continue; }
    flushList();
    para.push(text.trim());
  }
  flushPara();
  flushList();
  return { title, blocks };
}
