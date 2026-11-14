async page => {
  await page.setViewportSize({ width: 354, height: 666 });
  await page.goto('http://localhost:5173', { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(1500);
  
  // Check if we're on PIN screen
  const pinScreen = await page.locator('button:has-text("Видалити")').count();
  if (pinScreen > 0) {
    // Type PIN 1234
    for (const digit of ['1', '2', '3', '4']) {
      const btn = await page.locator(`button[role="button"]:has-text("${digit}")`, { exact: true }).first();
      await btn.click();
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(1000);
  }
  
  // Screenshot main card
  await page.screenshot({ path: 'home-black.png' });
  
  // Click right edge to switch to neighbor
  await page.mouse.click(348, 280);
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'home-white.png' });
  
  // Get card balance to confirm switch
  const bal = await page.evaluate(() => {
    const spans = Array.from(document.querySelectorAll('span'));
    const bal = spans.find(s => /\d+\s*₴/.test(s.textContent));
    return bal ? bal.textContent.trim() : 'not found';
  });
  
  return 'balance: ' + bal;
}
