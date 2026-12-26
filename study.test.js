const { test } = require("node:test"),
  assert = require("node:assert/strict");
const { areas, masked } = require("./study.js"),
  { make } = require("./phantom.js");
test("Reference has the noisy sector footprint but is independent of seed", () => {
  const a = make(720, 432, 10, true),
    b = make(720, 432, 11, true),
    s = make();
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, s);
  assert.equal(
    a.every((x, i) => Boolean(x) === Boolean(s[i])),
    true,
  );
  const masks = areas(a);
  assert.deepEqual(masked(masks, a, b), [0, 0, 0]);
  const rim = new Set(masks[1]);
  assert(masks[2].every((i) => !rim.has(i)));
});
test("Known per-pixel errors", () =>
  assert.deepEqual(masked([[0, 1], [0]], [10, 10], [7, 6]), [
    Math.sqrt(12.5),
    3,
  ]));
test("Rim and field minima diverge on the archived seeds", () => {
  const { rows } = require("./study.json");
  const best = (i) => [...rows].sort((a, b) => a.mean[i] - b.mean[i])[0].radius;
  assert.notEqual(best(1), best(0));
});
