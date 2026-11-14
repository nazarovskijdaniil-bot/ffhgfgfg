async page => {
  const rects = await page.evaluate(() => {
    const res = [];
    document.querySelectorAll('div.absolute.inset-0 > button').forEach((b, i) => {
      const r = b.getBoundingClientRect();
      res.push({
        idx: i,
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height)
      });
    });
    return res;
  });
  return JSON.stringify(rects, null, 2);
}
