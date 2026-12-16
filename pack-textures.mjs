// Offline only. Run from the repository root with Node and ImageMagick 6.
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Use the runtime layout directly. A row is always a whole number of
// compression blocks, so colours don't bleed across the tile boundaries.
const layout = JSON.parse(
  readFileSync("game.js", "utf8")
    .match(/const atlasRows = (\[[^;]+\]);/)[1]
    .replace(/,\s*\]/g, "]"),
);
const files = [
  "vault",
  "depths",
  "chapel",
  "dead",
  "underworld",
  "city",
  "mint",
  "gallows",
];
const tiles = [];
for (const name of files) {
  const grid = ["underworld", "gallows"].includes(name) ? 4 : 2;
  const file = name + ".jpg";
  const size = Number(execFileSync("identify", ["-format", "%w", file])) / grid;
  for (let i = 0; i < grid * grid; i++) {
    tiles.push([
      file,
      "-crop",
      `${size - 6}x${size - 6}+${(i % grid) * size + 3}+${Math.floor(i / grid) * size + 3}`,
      "+repage",
    ]);
  }
}
const dir = mkdtempSync(join(tmpdir(), "cask-"));
try {
  const sheets = [],
    seen = new Set();
  let pixels = 0;
  for (const [size, ...ids] of layout) {
    const cols = 512 / size,
      rows = Math.ceil(ids.length / cols);
    const list = [];
    for (const id of ids) {
      if (seen.has(id)) throw Error("Duplicate tile " + id);
      seen.add(id);
      const path = join(dir, id + ".png");
      execFileSync("convert", [
        ...tiles[id],
        "-filter",
        "Lanczos",
        "-resize",
        size + "x" + size + "!",
        ...(size < 128 ? ["-unsharp", "0x0.9+0.65+0.025"] : []),
        "-strip",
        path,
      ]);
      list.push(path);
      pixels += size * size;
    }
    const sheet = join(dir, size + ".png");
    execFileSync("montage", [
      ...list,
      "-background",
      "black",
      "-tile",
      cols + "x" + rows,
      "-geometry",
      size + "x" + size + "+0+0",
      sheet,
    ]);
    sheets.push(sheet);
  }
  if (seen.size !== tiles.length) throw Error("Missing texture");
  execFileSync("convert", [
    ...sheets,
    "-append",
    "-strip",
    "-quality",
    "79",
    "sheet.webp",
  ]);
  console.log(tiles.length, "textures,", pixels, "texels");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
