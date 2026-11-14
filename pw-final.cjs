async page => {
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const pin = await page.locator('button:has-text("Видалити")').count();
  if (pin > 0) {
    for (const d of ['1', '2', '3', '4']) {
      await page.locator('button', { hasText: new RegExp('^' + d + '$') }).first().click();
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(900);
  }
  await page.screenshot({ path: 'final-black.png' });
  await page.mouse.click(345, 305);
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'final-white.png' });
  return 'done';
}
