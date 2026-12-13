// Builds what the PhotoSwipe lightbox needs for every image in work_history.json:
// - Deep Zoom tiles in public/tiles/ (full-resolution pieces loaded when zooming in)
// - src/data/image-sizes.json (width/height per image; PhotoSwipe needs them up front)
// Runs before `dev` and `build`. Images that already have tiles are skipped.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const workHistory = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/work_history.json"), "utf8"),
);

const assets = new Set(
  workHistory.flatMap((job) => [job, ...(job.projects ?? [])].flatMap((o) => o.assets)),
);

const sizes = {};
let made = 0;
for (const src of assets) {
  if (!/\.(png|jpe?g)$/i.test(src)) continue; // non-images (e.g. iframe slides) need no tiles
  const file = path.join(root, "public", src);
  const { width, height } = await sharp(file).metadata();
  sizes[src] = { width, height };

  const out = path.join(root, "public/tiles", src.replace(/\.\w+$/, ""));
  if (fs.existsSync(`${out}.dzi`)) continue;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // flatten: transparent PNG areas would turn black in JPEG tiles
  // size 256 / overlap 0 match the deep zoom plugin defaults
  await sharp(file)
    .flatten({ background: "#ffffff" })
    .jpeg()
    .tile({ size: 256, overlap: 0, layout: "dz" })
    .toFile(`${out}.dz`);
  made++;
}

fs.writeFileSync(
  path.join(root, "src/data/image-sizes.json"),
  JSON.stringify(sizes, null, 2) + "\n",
);
console.log(`Done - tiles made for ${made} new images, sizes for ${Object.keys(sizes).length}: src/data/image-sizes.json`);
