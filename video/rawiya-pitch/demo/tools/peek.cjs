const { chromium } = require('playwright'); const os = require('os'); const path = require('path');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(os.homedir(), '.config/explainer-demo-chrome'), { executablePath: '/opt/pw-browsers/chromium', headless: true, viewport: { width: 1280, height: 660 }, args: ['--no-sandbox'] });
  const p = ctx.pages()[0] || await ctx.newPage();
  await p.goto(process.argv[2] || 'http://127.0.0.1:5173/'); await p.waitForTimeout(3000);
  console.log((await p.evaluate(() => document.querySelector('#ui').innerText.slice(0, 300))).replace(/\n+/g, ' | '));
  await p.screenshot({ path: path.join(__dirname, 'peek.png') }); await ctx.close();
})();
