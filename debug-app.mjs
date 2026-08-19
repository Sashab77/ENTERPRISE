export default async function run(page, ui) {
  // Wait longer for Angular to bootstrap
  await page.waitForTimeout(5000);

  // Check for any dynamic content
  const bodyHTML = await page.evaluate(() => {
    return {
      body: document.body.innerHTML.substring(0, 1000),
      hasAppRoot: !!document.querySelector('app-root'),
      appRootContent: document.querySelector('app-root')?.innerHTML.substring(0, 500) || 'empty',
      title: document.title,
      readyState: document.readyState
    };
  });

  // Check console messages
  const logs = [];
  page.on('console', msg => {
    logs.push({
      type: msg.type(),
      text: msg.text()
    });
  });

  await page.waitForTimeout(2000);

  return {
    ...bodyHTML,
    consoleLogs: logs.slice(0, 10)
  };
}
