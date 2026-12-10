// Finds a freely licensed photo of each catalog model on Wikimedia Commons,
// downloads it to public/catalog/ and records the credit and licence.
// Run from the project folder:  node scripts/fetch-catalog-photos.mjs
// Behind a proxy (Node 24+):    NODE_USE_ENV_PROXY=1 node scripts/fetch-catalog-photos.mjs
// Safe to re-run: products already recorded in candidates.json with their files on disk are skipped.
import { mkdir, writeFile, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const products = JSON.parse(await readFile(new URL("./catalog-photo-list.json", import.meta.url), "utf8"));
const outDir = path.resolve("public/catalog/commons");
await mkdir(outDir, { recursive: true });

const UA = "CatalogPhotoFetcher/1.0 (small business website; contact via site)";
const API = "https://commons.wikimedia.org/w/api.php";
const okLicence = /^(cc[- ]by|cc0|public domain|pd)/i;
const badWords = /(logo|screenshot|screen ?shot|box|packag|chip|soc|diagram|icon|wallpaper|map|svg|teardown|motherboard|battery|charger|case|launch event|keynote|presentation|store|billboard|poster)/i;

const slug = (s) => s.toLowerCase().replace(/\+/g, " plus").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const tokens = (s) =>
  s.toLowerCase().replace(/\(.*?\)/g, "").replace(/\+/g, " plus ").replace(/samsung watch/, "galaxy watch")
    .split(/[^a-z0-9]+/).filter((t) => t && !["apple", "samsung", "xiaomi", "google", "huawei"].includes(t));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BACKOFF = [5000, 10000, 20000, 40000, 60000];

// Up to 6 attempts; honours Retry-After when present, otherwise waits 5s, 10s, 20s, 40s, 60s.
async function fetchRetry(url) {
  let lastErr;
  for (let attempt = 0; attempt < 6; attempt++) {
    let wait = BACKOFF[Math.min(attempt, BACKOFF.length - 1)];
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.ok) return res;
      lastErr = new Error(`HTTP ${res.status} for ${url}`);
      const ra = res.headers.get("retry-after");
      if (ra) {
        const secs = Number(ra);
        const ms = Number.isFinite(secs) ? secs * 1000 : Date.parse(ra) - Date.now();
        if (ms > 0) wait = Math.min(ms, 120000);
      }
    } catch (err) {
      lastErr = err;
    }
    if (attempt < 5) await sleep(wait);
  }
  throw lastErr ?? new Error(`Request failed for ${url}`);
}

async function api(params) {
  const url = `${API}?${new URLSearchParams({ format: "json", origin: "*", ...params })}`;
  const res = await fetchRetry(url);
  return res.json();
}

function titleMatches(title, product) {
  const t = title.toLowerCase().replace(/[_\-]+/g, " ").replace(/\+/g, " plus ");
  const words = tokens(product);
  if (!words.every((w) => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(t))) return false;
  // Reject a more specific sibling model (e.g. "S22 Ultra" when we want "S22").
  for (const extra of ["ultra", "pro", "plus", "max", "fe", "mini", "lite", "edge", "classic", "xl", "5g"]) {
    if (!words.includes(extra) && new RegExp(`(^|[^a-z0-9])${extra}([^a-z0-9]|$)`).test(t)) return false;
  }
  return !badWords.test(t);
}

async function processProduct(product) {
  const query = product.replace(/\(.*?\)/g, "").replace(/^Samsung Watch/, "Galaxy Watch");
  const search = await api({ action: "query", list: "search", srnamespace: "6", srlimit: "40", srsearch: `${query} filetype:bitmap` });
  const titles = (search.query?.search ?? []).map((r) => r.title).filter((t) => titleMatches(t, product));
  const candidates = [];
  for (let i = 0; i < titles.length; i += 20) {
    const info = await api({
      action: "query", prop: "imageinfo", titles: titles.slice(i, i + 20).join("|"),
      iiprop: "url|extmetadata|size|mime", iiurlwidth: "900"
    });
    for (const page of Object.values(info.query?.pages ?? {})) {
      const ii = page.imageinfo?.[0];
      if (!ii || !/jpeg|png|webp/.test(ii.mime)) continue;
      const meta = ii.extmetadata ?? {};
      const licence = meta.LicenseShortName?.value ?? "";
      if (!okLicence.test(licence)) continue;
      if (ii.width < 400) continue;
      candidates.push({
        title: page.title,
        pageUrl: ii.descriptionurl,
        thumbUrl: ii.thumburl ?? ii.url,
        licence,
        licenceUrl: meta.LicenseUrl?.value ?? "",
        author: (meta.Artist?.value ?? "").replace(/<[^>]+>/g, "").trim()
      });
    }
  }
  candidates.sort((a, b) => titles.indexOf(a.title) - titles.indexOf(b.title));
  const picks = candidates.slice(0, 3);
  const saved = [];
  for (const [index, pick] of picks.entries()) {
    let res;
    try { res = await fetchRetry(pick.thumbUrl); } catch { continue; }
    const ext = pick.thumbUrl.match(/\.(png|webp)(?:$|\?)/i)?.[1]?.toLowerCase() ?? "jpg";
    const file = `${slug(product)}--${index + 1}.${ext}`;
    await writeFile(path.join(outDir, file), Buffer.from(await res.arrayBuffer()));
    saved.push({ ...pick, file: `/catalog/commons/${file}` });
  }
  return saved;
}

// Resume: keep earlier results; skip products already recorded whose files are all on disk.
// (Files on disk with no record in candidates.json are fetched again so their credits get recorded.)
const candidatesPath = path.join(outDir, "candidates.json");
let results = [];
try { results = JSON.parse(await readFile(candidatesPath, "utf8")); } catch {}
const onDisk = new Set(await readdir(outDir));
const done = new Set(
  results.filter((r) => r.candidates.length && r.candidates.every((c) => onDisk.has(path.basename(c.file)))).map((r) => r.product)
);
const failed = [];

for (const product of products) {
  if (done.has(product)) { console.log(`skip   ${product}  (already have files)`); continue; }
  try {
    const saved = await processProduct(product);
    results = results.filter((r) => r.product !== product);
    results.push({ product, candidates: saved });
    await writeFile(candidatesPath, JSON.stringify(results, null, 2));
    console.log(`${saved.length ? "found" : "NONE "}  ${product}  (${saved.length})`);
  } catch (err) {
    failed.push(product);
    console.log(`FAILED ${product}  (${err?.cause?.code ?? err.message})`);
  }
  await sleep(1500);
}

await writeFile(candidatesPath, JSON.stringify(results, null, 2));
console.log(`\nDone. ${results.filter((r) => r.candidates.length).length}/${products.length} products have at least one photo. ${failed.length} failed.`);
