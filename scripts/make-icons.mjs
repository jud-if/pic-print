import { mkdir } from "node:fs/promises";
import sharp from "sharp";

await mkdir("assets", { recursive: true });
const make = (size, out) => sharp("public/icons/icon.svg", { density: 300 }).resize(size, size).png().toFile(out);
await make(192, "public/icons/icon-192.png");
await make(512, "public/icons/icon-512.png");
await make(1024, "assets/logo.png");
