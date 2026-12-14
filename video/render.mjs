// Renders trailer.html to toones-trailer.mp4 (1920×1080, 30 fps) plus poster.jpg.
// Usage: cd video && npm install && npm run render
// Needs Chrome or Edge installed (or set CHROME_PATH).
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'toones-trailer.mp4');
const poster = path.join(here, 'poster.jpg');
const audio = path.join(here, 'assets', 'midterm-soundtrack.m4a');
const POSTER_AT = 8.6;

const executablePath = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(p => p && existsSync(p));
if (!executablePath) throw new Error('No Chrome/Edge found. Set CHROME_PATH to your browser executable.');

const browser = await puppeteer.launch({ executablePath, headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(pathToFileURL(path.join(here, 'trailer.html')).href + '?render', { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
const { DURATION, FPS } = await page.evaluate(() => ({ DURATION: window.TRAILER.DURATION, FPS: window.TRAILER.FPS }));
const frames = Math.round(DURATION * FPS);

const ff = spawn(ffmpegPath, [
  '-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-i', audio,
  '-filter_complex', `[1:a]atrim=0:${DURATION},afade=t=in:d=0.4,afade=t=out:st=${DURATION - 2}:d=2[a]`,
  '-map', '0:v', '-map', '[a]',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium',
  '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', out,
], { stdio: ['pipe', 'inherit', 'inherit'] });

const started = Date.now();
for (let i = 0; i < frames; i++) {
  await page.evaluate(t => window.TRAILER.renderAt(t), i / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  if (i % FPS === 0) process.stdout.write(`\rframe ${i}/${frames}  ${((Date.now() - started) / 1000).toFixed(0)}s`);
}
ff.stdin.end();
const [code] = await once(ff, 'close');

await page.evaluate(t => window.TRAILER.renderAt(t), POSTER_AT);
await page.screenshot({ path: poster, type: 'jpeg', quality: 88 });
await browser.close();
console.log(code === 0 ? `\nwrote ${out}` : `\nffmpeg exited with ${code}`);
process.exit(code);
