/**
 * Keeps ExecEngine Lite's links inside Lite.
 *
 * Lite's pages (flows/lite) are copies of the real ones. Every link they make
 * must go through `liteHref` or `toLite` (flows/lite/href.ts), or it would
 * take the reviewer out of Lite and into the real product. This fails on a
 * `conceptHref(` call, or a link written out to a product page, that does not.
 *
 * Shared code that hands links to Lite's pages passes them through
 * `useScopedHref` (lib/link-scope.ts) instead; the link guard on every Lite
 * page catches, and names in the console, anything that still slips out.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const LITE = join(ROOT, "flows", "lite");
const SKIP = new Set(["href.ts", "LinkGuard.tsx"]);

const { prototypeConfig } = await import(join(ROOT, "prototype.config.ts"));
const productFlows = prototypeConfig.flows.filter((f) => !f.experimental).map((f) => f.slug);
const productLink = new RegExp(`["'\`]/(${productFlows.join("|")})/`);

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.tsx?$/.test(name) && !SKIP.has(name)) yield path;
  }
}

// Links the sample data spells out (mock/*.ts), by the name they are used under:
// `EDIT_FLOW_HREF`, `homeHref` and so on.
const mockLink = new RegExp(`(\\w+)\\s*[:=]\\s*["'\`]/(${productFlows.join("|")})/`, "g");
const mockNames = new Set();
for (const name of readdirSync(join(ROOT, "mock"))) {
  if (!name.endsWith(".ts") || name.includes("scratch")) continue;
  for (const m of readFileSync(join(ROOT, "mock", name), "utf8").matchAll(mockLink)) mockNames.add(m[1]);
}
const mockUse = mockNames.size ? new RegExp(`\\b(${[...mockNames].join("|")})\\b`) : null;

const problems = [];
for (const file of files(LITE)) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    if (/^\s*(\*|\/\*)/.test(code)) return;
    const where = `${relative(ROOT, file)}:${i + 1}`;
    if (/\bconceptHref\(/.test(code)) problems.push(`${where}  conceptHref( — use liteHref( so it stays in Lite`);
    else if (productLink.test(code) && !/\btoLite\(/.test(code)) problems.push(`${where}  a link to a product page — wrap it in toLite(…)`);
    else if (mockUse && !/^\s*import\b/.test(code) && !/^\s*[\w\s,]*\}?\s*from\s/.test(code) && mockUse.test(code) && !/\btoLite\(/.test(code))
      problems.push(`${where}  ${code.match(mockUse)[1]} is a link from the sample data — wrap it in toLite(…)`);
  });
}

if (problems.length) {
  console.error(`check:lite — ${problems.length} link(s) in flows/lite would leave Lite:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("check:lite — every link in flows/lite stays inside Lite");
