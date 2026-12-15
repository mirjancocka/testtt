const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file:///home/user/testtt/marketing/flyer/source/flyer.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.pdf({ path: '/home/user/testtt/marketing/flyer/al-sole-catering-flyer.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.setViewportSize({ width: 794, height: 1123 });
  await p.emulateMedia({ media: 'print' });
  const pages = await p.$$('.page');
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `/tmp/flyer-p${i+1}.png` });
  // overflow check
  const over = await p.evaluate(() => [...document.querySelectorAll('.page *')].filter(e => e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflow !== 'visible').map(e => e.className));
  console.log('overflow', over);
  await b.close();
})();
