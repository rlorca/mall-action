// Launches Chromium for automated playtests, with a GPU-backed WebGL if the
// machine has one.
import { chromium } from 'playwright';

export async function launch({ width = 1280, height = 960 } = {}) {
  const browser = await chromium.launch({
    args: ['--use-angle=default', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
  });
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}\n${e.stack}`));
  page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`));
  return { browser, context, page, problems };
}
