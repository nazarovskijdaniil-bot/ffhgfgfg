async page => {
  await page.setViewportSize({ width: 354, height: 666 });
  await page.goto('http://localhost:5173', { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(1000);
  const pin = await page.locator('button:has-text("Видалити")').count();
  if (pin > 0) {
    for (const d of ['1', '2', '3', '4']) {
      await page.locator('button', { hasText: new RegExp('^' + d + '$') }).first().click();
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(900);
  }
  await page.evaluate(() => {
    const st = document.createElement('style');
    st.textContent = '*{transition:none!important}';
    document.head.appendChild(st);
  });
  return 'ready';
}
