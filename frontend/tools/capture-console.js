const puppeteer = require('puppeteer');

(async () => {
  const url = process.argv[2] || 'http://localhost:4201';
  console.log('Opening', url);
  const fs = require('fs');
  const possible = [process.env.CHROME, process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ].filter(Boolean);
  let executablePath = possible.find(p => p && fs.existsSync(p));
  const launchOptions = { args: ['--no-sandbox','--disable-setuid-sandbox'] };
  if (executablePath) launchOptions.executablePath = executablePath;
  const browser = await puppeteer.launch(launchOptions);
  const page = await browser.newPage();

  page.on('console', msg => {
    try {
      const args = msg.args();
      const texts = args.map(a => a.toString());
      console.log('[PAGE CONSOLE]', msg.type(), texts.join(' '));
    } catch (e) {
      console.log('[PAGE CONSOLE]', msg.type(), msg.text());
    }
  });

  page.on('pageerror', err => {
    console.log('[PAGE ERROR]', err && err.stack ? err.stack : err.toString());
  });

  page.on('response', r => {
    if (r.status() >= 400) console.log('[PAGE RESPONSE]', r.status(), r.url());
  });

  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    // Give the app some time to throw bootstrap errors
    await page.waitForTimeout(3000);
  } catch (e) {
    console.error('Navigation error', e && e.stack ? e.stack : e.toString());
  }

  await browser.close();
  console.log('Done');
  process.exit(0);
})();
