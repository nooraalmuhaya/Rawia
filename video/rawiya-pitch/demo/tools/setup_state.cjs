// Off-camera set-up for a take: reset the demo data, sign in as Amal, solve the second Learn challenge, return Home.
// Uses the recorder's own Chrome profile so the take opens straight into this state.
const { chromium } = require('playwright'); const os = require('os'); const path = require('path');
const PROFILE = path.join(os.homedir(), '.config/explainer-demo-chrome');
(async () => {
  const ctx = await chromium.launchPersistentContext(PROFILE, { executablePath: '/opt/pw-browsers/chromium', headless: true, viewport: { width: 1280, height: 660 }, args: ['--no-sandbox'] });
  const p = ctx.pages()[0] || await ctx.newPage();
  const B = (n, o = {}) => p.getByRole('button', { name: n, exact: !!o.exact }).nth(o.nth || 0);
  await p.goto('http://127.0.0.1:5173/#session'); await p.waitForTimeout(2500);
  if (await B('English', { exact: true }).isVisible().catch(() => false)) { await B('English', { exact: true }).click(); await p.waitForTimeout(600); }
  if (await B('Start the demo again').isVisible().catch(() => false)) { await B('Start the demo again').click(); await p.waitForTimeout(800);
    for (const n of ['Yes', 'Start again', 'Reset']) { const y = p.getByRole('button', { name: n }); if (await y.first().isVisible().catch(() => false)) { await y.first().click(); break; } } }
  else await B('Load demo').click();
  await p.waitForTimeout(2500);
  await B('Amal').click(); await p.waitForTimeout(1500);
  await B('Open Weekly Impact').click(); await p.waitForTimeout(900);
  await B('Answer the challenge', { nth: 1 }).click(); await p.waitForTimeout(900);
  for (const [n, k] of [[0, 5], [1, 6], [2, 3]]) for (let i = 0; i < k; i++) { await B('+', { exact: true, nth: n }).click(); await p.waitForTimeout(80); }
  await B('Check').click(); await p.waitForTimeout(1800);
  await B('Home', { exact: true }).first().click(); await p.waitForTimeout(1200);
  const txt = await p.evaluate(() => document.querySelector('#ui').innerText.slice(0, 400));
  console.log(txt.replace(/\n+/g, ' | '));
  await p.screenshot({ path: path.join(__dirname, 'setup_end.png') });
  await ctx.close();
})();
