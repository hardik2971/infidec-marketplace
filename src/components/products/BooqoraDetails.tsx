import { readFileSync } from "node:fs";
import { join } from "node:path";
import "./booqora-details.css";

/**
 * Booqora product page description.
 * The content lives in one plain HTML snippet in the item-description style
 * (h2-h4, p, ul, table, pre and img, no inline styles):
 *   public/docs/booqora/booqora-details.html
 * booqora-details.css styles those tags inside .bq-plain only.
 * The product page is pre-rendered at build time, so the file is read once per build.
 * Anchors used by the page tabs: #overview, #features, #support.
 */
const HTML_FILE = join(process.cwd(), "public", "docs", "booqora", "booqora-details.html");

export function BooqoraDetails() {
  const html = readFileSync(HTML_FILE, "utf8");
  const body = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
  return <article className="bq-details bq-plain" dangerouslySetInnerHTML={{ __html: body }} />;
}
