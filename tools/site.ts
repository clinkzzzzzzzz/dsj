import { copyFile, mkdir } from "node:fs/promises";
import { build } from "esbuild";

const out = "build/site";
await mkdir(out, { recursive: true });
await build({
  entryPoints: ["demo/main.ts"],
  bundle: true,
  format: "esm",
  target: "es2023",
  outdir: out,
});
for (const file of ["index.html", "style.css"]) await copyFile("demo/" + file, out + "/" + file);
await copyFile("examples/trace.json", out + "/trace.json");
