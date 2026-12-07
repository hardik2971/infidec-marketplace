import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Evento product page description.
 * The content lives in one plain HTML snippet (simple tags, inline styles only):
 *   public/docs/evento/evento-details.html
 * Edit that file to change the page; its whole content is shown here
 * (if it is ever wrapped in <body>, only the body is used).
 * The product page is pre-rendered at build time, so the file is read once per build.
 * Anchors used by the page tabs: #overview, #features, #support.
 */
const HTML_FILE = join(process.cwd(), "public", "docs", "evento", "evento-details.html");

export function EventoDetails() {
  const html = readFileSync(HTML_FILE, "utf8");
  const body = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
  return <article className="ev-details" dangerouslySetInnerHTML={{ __html: body }} />;
}
