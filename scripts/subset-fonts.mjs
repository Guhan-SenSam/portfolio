import { readFile, writeFile, mkdir } from "node:fs/promises";
import subsetFont from "subset-font";

const TEXT =
  Array.from({ length: 0x7e - 0x20 + 1 }, (_, i) => String.fromCodePoint(0x20 + i)).join("") +
  "\u00a0—–·’“”…★→©";

const JOBS = [
  ["node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2", "public/fonts/archivo.woff2"],
  ["node_modules/@fontsource-variable/overpass-mono/files/overpass-mono-latin-wght-normal.woff2", "public/fonts/overpass-mono.woff2"],
];

await mkdir("public/fonts", { recursive: true });
let total = 0;
for (const [from, to] of JOBS) {
  const out = await subsetFont(await readFile(from), TEXT, { targetFormat: "woff2" });
  await writeFile(to, out);
  total += out.length;
  console.log(`${to} ${out.length} bytes`);
}
console.log(`total ${total} bytes`);
if (total >= 70000) {
  console.error("over the 70 KB budget");
  process.exit(1);
}
