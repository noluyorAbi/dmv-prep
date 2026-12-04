// Render every animated scene to a small looping webm (VP9) and mp4 (H.264) in ../public/media.
// Usage: node render.mjs [scene-id ...]
// Uses an already installed chrome-headless-shell when REMOTION_BROWSER is set (no download).
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'public', 'media');
mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER || null;
const only = process.argv.slice(2);

const serveUrl = await bundle({ entryPoint: join(here, 'src', 'index.ts'), publicDir: join(here, 'public') });
const ids = ['four-way-stop', 'right-on-red', 'school-bus', 'freeway-merge'].filter((id) => !only.length || only.includes(id));

const kb = (p) => `${Math.round(statSync(p).size / 1024)} KB`;
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, inputProps: { id }, browserExecutable });
  const common = { composition, serveUrl, inputProps: { id }, browserExecutable, muted: true, chromiumOptions: { gl: 'swiftshader' } };
  const webm = join(outDir, `${id}.webm`);
  await renderMedia({ ...common, codec: 'vp9', crf: 40, outputLocation: webm, imageFormat: 'png' });
  const raw = join(outDir, `${id}.raw.mp4`);
  const mp4 = join(outDir, `${id}.mp4`);
  await renderMedia({ ...common, codec: 'h264', crf: 28, x264Preset: 'veryslow', pixelFormat: 'yuv420p', outputLocation: raw, imageFormat: 'png' });
  // move the index to the front so playback starts before the whole file has loaded
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-c', 'copy', '-movflags', '+faststart', '-an', mp4]);
  rmSync(raw);
  console.log(`${id}: webm ${kb(webm)}, mp4 ${kb(mp4)}`);
}

// the bundle is a temporary webpack build in the OS temp folder; remove it
rmSync(serveUrl, { recursive: true, force: true });
