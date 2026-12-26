/* A deterministic teaching target with three circular inclusions and depth markers.
 * Its geometry and noise are illustrative. No image or patient input is accepted.
 */
const Phantom = (() => {
  function check(image, w, h) {
    if (
      !(image instanceof Uint8ClampedArray) ||
      image.length !== w * h ||
      !Number.isInteger(w) ||
      !Number.isInteger(h) ||
      w < 3 ||
      h < 3
    )
      throw new RangeError("Unexpected buffer dimensions");
  }
  function make(w = 720, h = 432, seed = 148, reference = false) {
    const out = new Uint8ClampedArray(w * h);
    check(out, w, h);
    let state = seed >>> 0;
    const noise = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const targets = [
      [-0.196, 0.54, 0.102, 0.28],
      [0.147, 0.43, 0.065, 1.37],
      [0.06, 0.75, 0.116, 0.58],
    ];
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = (i - w / 2) / h,
          y = j / h + 0.135;
        const r = Math.hypot(x, y);
        if (Math.abs(Math.atan2(x, y)) > 0.79 || r > 1.078 || r < 0.197)
          continue;
        const ripple =
          r + 0.013 * Math.sin(18 * x + 8 * y) + 0.016 * Math.cos(9 * x);
        const peak = (z) => Math.exp(-z * z);
        let base =
          84 +
          16 * Math.sin(ripple * 49) +
          7 * Math.cos(125 * ripple) +
          61 * peak((ripple - 0.33) * 95) +
          55 * peak((ripple - 0.94) * 110);
        for (const [cx, cy, radius, gain] of targets) {
          const d = Math.hypot(x - cx, y - cy);
          if (d < radius) base *= gain;
          base += 62 * peak((d - radius) * 210);
        }
        out[j * w + i] = Math.max(
          1,
          reference
            ? base * (0.16 + (0.84 * Math.sqrt(Math.PI)) / 2) + 4.5
            : base *
                (0.16 + 0.84 * Math.sqrt(-Math.log(Math.max(noise(), 1e-8)))) +
                9 * noise(),
        );
      }
    return out;
  }

  // Prefix sums keep the normalised in-fan box mean O(width × height).
  function smooth(src, w, h, radius) {
    check(src, w, h);
    if (!Number.isInteger(radius) || radius < 0 || radius > 16)
      throw new RangeError("Radius must be 0–16");
    if (!radius) return src.slice();
    const stride = w + 1;
    const sums = new Float64Array(stride * (h + 1)),
      counts = new Uint32Array(sums.length);
    for (let y = 0; y < h; y++) {
      let sum = 0,
        count = 0;
      for (let x = 0; x < w; x++) {
        const k = (y + 1) * stride + x + 1,
          v = src[y * w + x];
        sum += v;
        if (v) count++;
        sums[k] = sum + sums[k - stride];
        counts[k] = count + counts[k - stride];
      }
    }
    const out = new Uint8ClampedArray(src.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const k = y * w + x;
        if (!src[k]) continue;
        const x0 = Math.max(0, x - radius),
          x1 = Math.min(w, x + radius + 1);
        const y0 = Math.max(0, y - radius) * stride,
          y1 = Math.min(h, y + radius + 1) * stride;
        const area = (a) => a[y1 + x1] + a[y0 + x0] - a[y0 + x1] - a[y1 + x0];
        out[k] = area(sums) / area(counts);
      }
    return out;
  }
  function difference(a, b) {
    if (a.length !== b.length) throw new RangeError("Image sizes differ");
    let n = 0,
      sum = 0,
      changed = 0;
    for (let i = 0; i < a.length; i++)
      if (a[i]) {
        n++;
        sum += Math.abs(a[i] - b[i]);
        if (a[i] !== b[i]) changed++;
      }
    return { pixels: n, changed, mean: n ? sum / n : 0 };
  }
  return { make, smooth, difference };
})();
if (typeof module !== "undefined") module.exports = Phantom;
