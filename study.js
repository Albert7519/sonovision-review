/* A known target lets us distinguish a low-variance picture from a faithful one. */
const { make, smooth } = require("./phantom.js");
const W = 720,
  H = 432;
function masked(masks, target, image) {
  return masks.map((indices) => {
    let s = 0;
    for (const i of indices) s += (target[i] - image[i]) ** 2;
    return Math.sqrt(s / indices.length);
  });
}
function areas(target) {
  const rim = [],
    core = [],
    all = [];
  // Left disk, in the same sector coordinates as make().
  for (let i = 0; i < target.length; i++) {
    if (!target[i]) continue;
    all.push(i);
    const x = ((i % W) - W / 2) / H,
      y = Math.floor(i / W) / H + 0.135;
    const d = Math.hypot(x + 0.196, y - 0.54);
    if (Math.abs(d - 0.102) * H <= 2) rim.push(i);
    if (d < 0.072) core.push(i);
  }
  return [all, rim, core];
}
function run(count = 24) {
  const target = make(W, H, 0, true),
    masks = areas(target);
  const radii = [0, 1, 2, 3, 4, 6, 8, 12, 16];
  const rows = radii.map((radius) => ({ radius, errors: [] }));
  for (let i = 0; i < count; i++) {
    const x = make(W, H, 1000 + i);
    for (const row of rows)
      row.errors.push(masked(masks, target, smooth(x, W, H, row.radius)));
  }
  for (const r of rows) {
    r.mean = masks.map(
      (_, i) => r.errors.reduce((s, e) => s + e[i], 0) / count,
    );
    r.se = masks.map((_, i) =>
      Math.sqrt(
        r.errors.reduce((s, e) => s + (e[i] - r.mean[i]) ** 2, 0) /
          (count * (count - 1)),
      ),
    );
  }
  return {
    regions: ["sector", "rim", "core"],
    pixels: masks.map((m) => m.length),
    first_seed: 1000,
    count,
    rows,
  };
}
module.exports = { areas, masked, run };
if (require.main === module)
  require("fs").writeFileSync(
    "study.json",
    JSON.stringify(run(), null, 2) + "\n",
  );
