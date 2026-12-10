import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";

const projectRoot = "C:\\Users\\Administrator\\Desktop\\Github Projects\\Sourcing website";
const fallbackFile = path.join(projectRoot, "data", "fallback-official-images.json");
const outDir = path.join(projectRoot, "public", "catalog", "fallback");
const mappingFile = path.join(projectRoot, "data", "catalog-images.ts");

const items = JSON.parse(await readFile(fallbackFile, "utf8"));
await mkdir(outDir, { recursive: true });

const slug = (value) =>
  value.toLowerCase().replace(/\+/g, " plus ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";

async function fetchImage(url) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      lastError = error;
      await sleep(700 * (attempt + 1));
    }
  }
  throw lastError;
}

const saved = [];
const failed = [];

for (const item of items) {
  const base = slug(item.product);
  const file = `${base}-fallback.jpg`;
  const filePath = path.join(outDir, file);
  const rel = `/catalog/fallback/${file}`;

  try {
    await access(filePath);
    saved.push({ product: item.product, file: rel, title: item.title });
  } catch {
    try {
      const bytes = await fetchImage(item.imageUrl);
      await writeFile(filePath, bytes);
      saved.push({ product: item.product, file: rel, title: item.title });
    } catch (error) {
      failed.push({ product: item.product, reason: error.message, imageUrl: item.imageUrl });
    }
  }
}

const mapping = new Map(saved.map((x) => [x.product, x.file]));
const existing = await readFile(mappingFile, "utf8");
const nextLines = existing.split(/\r?\n/).map((line) => {
  const match = line.match(/^(\s*)"([^"]+)":\s*"([^"]+)",\s*$/);
  if (!match) return line;
  const [, indent, product] = match;
  if (mapping.has(product)) return `${indent}"${product}": "${mapping.get(product)}",`;
  return line;
});

await writeFile(mappingFile, `${nextLines.join("\n")}\n`);
await writeFile(
  path.join(projectRoot, "data", "fallback-applied.json"),
  JSON.stringify({ applied: saved.length, failed, appliedProducts: saved.map((x) => x.product) }, null, 2),
);

console.log(JSON.stringify({ applied: saved.length, failed: failed.map((x) => x.product) }, null, 2));
