async page => {
  const probe = async (x, y) => {
    return await page.evaluate(([x, y]) => {
      const el = document.elementFromPoint(x, y);
      const path = [];
      let n = el;
      while (n && path.length < 3) {
        if (n.tagName === 'BUTTON') return 'BUTTON';
        n = n.parentElement;
      }
      return el ? el.tagName : 'none';
    }, [x, y]);
  };
  const points = [[340, 300], [345, 300], [348, 300], [340, 290], [345, 290], [348, 290], [10, 300], [9, 300], [12, 300]];
  const results = [];
  for (const [x, y] of points) {
    const hit = await probe(x, y);
    results.push(`(${x},${y}): ${hit}`);
  }
  return results.join('\\n');
}
