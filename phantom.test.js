const test = require("node:test");
const assert = require("node:assert/strict");
const { make, smooth, difference } = require("./phantom");
const a = make(120, 72);
test("deterministic texture and alternative realisations", () => {
  assert.deepEqual(make(120, 72), a);
  assert.notDeepEqual(make(120, 72, 200), a);
});
test("zero radius yields an independent identical buffer", () => {
  const b = smooth(a, 120, 72, 0);
  assert.notEqual(a, b);
  assert.deepEqual(a, b);
  assert.equal(difference(a, b).mean, 0);
});
test("preserve source and mask", () => {
  const copy = a.slice(),
    b = smooth(a, 120, 72, 4);
  assert.deepEqual(a, copy);
  assert.deepEqual(
    a.map((x) => !x),
    b.map((x) => !x),
  );
  assert.ok(difference(a, b).changed > 0);
});
test("prefix sums agree with a direct masked mean at borders and inside", () => {
  const w = 17,
    h = 12,
    img = make(w, h),
    radius = 3,
    actual = smooth(img, w, h, radius);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!img[y * w + x]) continue;
      const inputs = [];
      for (let j = Math.max(y - radius, 0); j <= Math.min(h - 1, y + radius); j++)
        for (let i = Math.max(x - radius, 0); i <= Math.min(w - 1, x + radius); i++)
          if (img[j * w + i]) inputs.push(img[j * w + i]);
      assert.equal(
        actual[y * w + x],
        new Uint8ClampedArray([inputs.reduce((s, v) => s + v) / inputs.length])[0],
      );
    }
});
test("filter preserves a constant region", () => {
  const constant = a.map((v) => (v ? 150 : 0));
  assert.deepEqual(smooth(constant, 120, 72, 8), constant);
});
test("shape and bounds checks", () => {
  assert.throws(() => smooth(a, 121, 72, 0), RangeError);
  assert.throws(() => smooth(a, 120, 72, -1), RangeError);
  assert.throws(() => difference(a, a.slice(1)), RangeError);
});
