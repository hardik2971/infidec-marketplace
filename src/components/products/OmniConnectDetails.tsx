import { readFileSync } from "node:fs";
import { join } from "node:path";

/** OmniConnect product description: the hand-built HTML in public/docs/omniconnect, read at build time. */
const HTML_FILE = join(process.cwd(), "public", "docs", "omniconnect", "omniconnect-details.html");

export function OmniConnectDetails() {
  const html = readFileSync(HTML_FILE, "utf8");
  const body = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
  return <article className="bq-details" dangerouslySetInnerHTML={{ __html: body }} />;
}
