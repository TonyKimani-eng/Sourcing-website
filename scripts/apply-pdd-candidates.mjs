// Downloads previously matched PDD candidate images and repoints non-iPhone mappings.
// iPhone products are never read or changed by this script.
import { mkdir, writeFile, readFile, readdir, access } from "node:fs/promises";
import path from "node:path";

const projectRoot = "C:\\Users\\Administrator\\Desktop\\Github Projects\\Sourcing website";
const candidateFile = path.join(projectRoot, "data", "pdd-candidates.json");
const outDir = path.join(projectRoot, "public", "catalog", "pdd");
const mappingFile = path.join(projectRoot, "data", "catalog-images.ts");

const candidates = JSON.parse(await readFile(candidateFile, "utf8"));
const matched = candidates.filter((x) => x.matched && x.imageUrl);
await mkdir(outDir, { recursive: true });

const slug = (value) =>
  value
    .toLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";

async function fetchImage(url) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Referer: "https://mobile.yangkeduo.com/" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      lastError = error;
      await sleep(800 * (attempt + 1));
    }
  }
  throw lastError;
}

const saved = [];
const failed = [];

for (const item of matched) {
  const base = slug(item.product);
  let ext = "jpg";
  const extMatch = item.imageUrl.match(/\.(png|webp|jpe?g)(?:$|\?)/i);
  if (extMatch) ext = extMatch[1].toLowerCase().replace("jpeg", "jpg");

  const file = `${base}-pdd.${ext}`;
  const filePath = path.join(outDir, file);
  const rel = `/catalog/pdd/${file}`;

  try {
    await access(filePath);
    saved.push({ product: item.product, file: rel, title: item.title, source: item.source });
  } catch {
    try {
      const bytes = await fetchImage(item.imageUrl);
      await writeFile(filePath, bytes);
      saved.push({ product: item.product, file: rel, title: item.title, source: item.source });
    } catch (error) {
      failed.push({ product: item.product, reason: error.message, imageUrl: item.imageUrl });
    }
  }
}

const mapping = new Map(saved.map((x) => [x.product, x.file]));
const existing = await readFile(mappingFile, "utf8");
const lines = existing.split(/\r?\n/);
const untouched = [];

const nextLines = lines.map((line) => {
  const match = line.match(/^(\s*)"([^"]+)":\s*"([^"]+)",\s*$/);
  if (!match) return line;
  const [, indent, product] = match;
  if (mapping.has(product)) return `${indent}"${product}": "${mapping.get(product)}",`;
  untouched.push(product);
  return line;
});

await writeFile(mappingFile, `${nextLines.join("\n")}\n`);

const summary = {
  matched: matched.length,
  downloaded: saved.length,
  failed: failed.map((x) => ({ product: x.product, reason: x.reason.message })),
  mapped: saved.map((x) => x.product),
  untouchedCount: untouched.length,
};

await writeFile(path.join(projectRoot, "data", "pdd-applied.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
