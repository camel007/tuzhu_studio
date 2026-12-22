// Rebuild the desktop and browser icons from one vector master, after CAD's npm ci.
import * as NodeFSP from "node:fs/promises";
import * as NodeModule from "node:module";

const require = NodeModule.createRequire(new URL("../text-to-cad/package.json", import.meta.url));
const sharp = require("sharp");
const brand = new URL("../brand/", import.meta.url);
const master = await NodeFSP.readFile(new URL("mark.svg", brand), "utf8");
const save = (name, data) => NodeFSP.writeFile(new URL(name, brand), data);
const raster = (size) =>
  sharp(Buffer.from(master), { density: 576 }).resize(size, size).png().toBuffer();

await save(
  "splash.svg",
  master.replace(
    "</defs>",
    `  <style>
      @media (prefers-reduced-motion: no-preference) {
        #left, #right, #cap { animation: seat .42s cubic-bezier(.2,.7,.2,1) backwards; }
        #right { animation-delay: .08s; }
        #cap { animation-delay: .16s; }
        @keyframes seat { from { opacity: 0; transform: translateY(-10px); } }
      }
    </style>
  </defs>`,
  ),
);
await save("app-icon.png", await raster(1024));
await save("apple-touch-icon.png", await raster(180));
for (const size of [192, 512]) await save(`icon-${size}x${size}.png`, await raster(size));

// Each ICO directory entry points to a full PNG at the native Windows scale.
const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256];
const directory = Buffer.alloc(6 + 16 * sizes.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
const images = [];
for (const [index, size] of sizes.entries()) {
  const png = await raster(size);
  if (size === 16 || size === 32) await save(`favicon-${size}x${size}.png`, png);
  const entry = directory.subarray(6 + index * 16);
  entry[0] = entry[1] = size === 256 ? 0 : size;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  images.push(png);
  offset += png.length;
}
await save("favicon.ico", Buffer.concat([directory, ...images]));
