async page => {
  const pin = await page.locator('button:has-text("Видалити")').count();
  if (pin > 0) {
    for (const d of ['1', '2', '3', '4']) {
      await page.getByRole('button', { name: d, exact: true }).click();
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(1000);
  }
  const n = await page.locator('div.absolute.inset-0 > button').count();
  return 'buttons=' + n;
}
