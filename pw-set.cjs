async page => {
  const cands = [
    ['candN', 386, 40, -260, 20, 58],
    ['candO', 386, 36, -260, 20, 58],
    ['candP', 380, 40, -250, 22, 58],
    ['candQ', 392, 40, -270, 18, 58],
  ];
  const setNb = async (dx, dy, dz, ry, rx) => {
    for (const idx of [1, 2]) {
      const sign = idx === 1 ? 1 : -1;
      await page.evaluate(({ idx, sign, dx, dy, dz, ry, rx }) => {
        const b = document.querySelectorAll('div.absolute.inset-0 > button')[idx];
        b.style.transform =
          'translate3d(' + sign * dx + 'px, ' + dy + 'px, ' + dz + 'px) rotateY(' + sign * ry + 'deg) rotateX(' + rx + 'deg)';
      }, { idx, sign, dx, dy, dz, ry, rx });
    }
  };
  const out = [];
  for (const [name, dx, dy, dz, ry, rx] of cands) {
    await setNb(dx, dy, dz, ry, rx);
    await page.waitForTimeout(150);
    await page.screenshot({ path: name + '.png' });
  }
  return 'ok';
}
