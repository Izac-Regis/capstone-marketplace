import { existsSync } from "node:fs";
import { cp, mkdir } from "node:fs/promises";
import path from "node:path";

// o output standalone não copia .next/static nem public; copia para o `npm start` funcionar
const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

if (!existsSync(standalone)) {
  console.warn("[prepare-standalone] .next/standalone não encontrado; nada a fazer.");
  process.exit(0);
}

await mkdir(path.join(standalone, ".next"), { recursive: true });
await cp(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"), {
  recursive: true,
});

const publicDir = path.join(root, "public");
if (existsSync(publicDir)) {
  await cp(publicDir, path.join(standalone, "public"), { recursive: true });
}

console.log("[prepare-standalone] assets estáticos copiados para .next/standalone.");
