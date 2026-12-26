// Graba la música original (scripts/music-tracks.js) en public/music/*.mp3. Requiere ffmpeg y Playwright con Chromium.
// npm run music            (todas)   ·   npm run music -- lake
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const SR = 48000, PAD = 0.5; // margen repetido en cada extremo (igual que "pad" en src/lib/music.js)
const names = process.argv.slice(2).length ? process.argv.slice(2) : ["lake", "lesson"];
const code = readFileSync(new URL("./music-tracks.js", import.meta.url), "utf8");
const tmp = mkdtempSync(join(tmpdir(), "music-"));
mkdirSync("public/music", { recursive: true });
const browser = await chromium.launch();
await Promise.all(names.map(async (name) => {
  const page = await browser.newPage();
  const b64 = await page.evaluate(async ([src, n, sr, padS]) => {
    let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; // siempre el mismo ruido
    const { render } = await import(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
    const [l, r] = await render(n, sr);
    const L = l.length, pad = Math.round(padS * sr), out = new Float32Array((L + 2 * pad) * 2);
    for (let i = 0; i < L + 2 * pad; i++) { const k = (i - pad + L) % L; out[2 * i] = l[k]; out[2 * i + 1] = r[k]; }
    const u8 = new Uint8Array(out.buffer); let str = "";
    for (let i = 0; i < u8.length; i += 32768) str += String.fromCharCode(...u8.subarray(i, i + 32768));
    return btoa(str);
  }, [code, name, SR, PAD]);
  const raw = join(tmp, `${name}.f32`);
  writeFileSync(raw, Buffer.from(b64, "base64"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "f32le", "-ar", SR, "-ac", 2, "-i", raw, "-b:a", "128k", `public/music/${name}.mp3`].map(String));
  console.log(name, "listo");
}));
await browser.close();
