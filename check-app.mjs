export default async function run(page, ui) {
  const errors = [];
  
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      errors.push({
        type: msg.type(),
        text: msg.text()
      });
    }
  });

  page.on('pageerror', err => {
    errors.push({
      type: 'pageerror',
      text: err.toString(),
      stack: err.stack
    });
  });

  // Wait a bit for any async errors
  await page.waitForTimeout(3000);

  // Check if app-root exists
  const appRoot = await page.$('app-root');
  const rootContent = appRoot ? await appRoot.innerHTML() : 'NOT FOUND';
  const bodyContent = await page.evaluate(() => document.body.innerHTML.substring(0, 1000));

  return {
    errors,
    appRootExists: !!appRoot,
    appRootContent: rootContent.substring(0, 500),
    bodyContent
  };
}
