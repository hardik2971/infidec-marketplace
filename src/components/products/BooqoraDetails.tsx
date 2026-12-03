import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Booqora product page description.
 * The content lives in one plain HTML snippet (simple tags, inline styles only):
 *   public/docs/booqora/booqora-details.html
 * Edit that file to change the page; its whole content is shown here
 * (if it is ever wrapped in <body>, only the body is used).
 * The product page is pre-rendered at build time, so the file is read once per build.
 * Anchors used by the page tabs: #overview, #features, #support.
 */
const HTML_FILE = join(process.cwd(), "public", "docs", "booqora", "booqora-details.html");

export function BooqoraDetails() {
  const html = readFileSync(HTML_FILE, "utf8");
  const body = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
  return <article className="bq-details" dangerouslySetInnerHTML={{ __html: body }} />;
}
