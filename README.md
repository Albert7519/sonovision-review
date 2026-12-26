# SonoVision · Image review prototype

[Try the interactive demo](https://albert7519.github.io/projects/sonovision/)

**Keep the source visible while comparing a filtered view.** This offline teaching prototype renders a synthetic 720 × 432 sector with three circular targets. No patient images, upload flow, server, model weights or external requests.

![Original and smoothed synthetic test pattern](figure.svg)

## Where does smoothing help?

The full image rewards a different filter from the narrow rim. A band within two pixels of the left circle’s boundary occupies just **1,113 of 165,627** sector pixels. A small global error can hide a large local one.

| Radius | Whole sector RMSE | Left rim RMSE | Left core RMSE |
| ---: | ---: | ---: | ---: |
| 0 | 33.75 | 40.35 | 9.54 |
| 1 | 11.40 | **19.23** | 3.20 |
| 4 | **6.19** | 30.46 | 1.17 |
| 6 | 7.11 | 35.75 | **1.07** |

The [sweep](study.js) compares nine radii on the same 24 synthetic fields (seeds 1000–1023). For each field, compute RMSE in 8-bit intensity units separately within each mask. Then average the 24 errors. The core radius is 0.072 times the image height. The 1,113 rim pixels count once each, including the bright ring and both sides of the step.

The reference replaces the random terms in the image generator with their pre-clipping expectations. For uniform U, the mean of √(−log U) is √π/2. Quantization, the lower noise cutoff and clipping mean this target can differ from the expected stored pixel. The reference is an idealized rendering of the known pattern. It cannot establish performance on anatomical images.

Try radius 1 and 4 at 2× zoom. The live view reports change from the *noisy input*. It must read zero at radius zero even though the reference error there is high. This distinction is why the export keeps both views.

Run `node study.js` and inspect the [per-field errors and standard errors](study.json). Only the tested grid and the fixed target geometry were compared.

## Review in one minute

1. Open [index.html](index.html) in a browser. Drag the divider or use the keyboard-accessible slider.
2. Set radius to zero. Mean absolute change and the fraction of changed pixels should both be zero.
3. Select the left circle, then increase the filter radius. Compare the texture and the thin rim using the paired view.
4. Choose **Export PNG**, inspect the labelled preview, then select **Save PNG** (or save the preview image directly). The 1520 × 628 output always includes both panels, the synthetic label, seed, crop bounds and filter radius.

## Scope and authorship

The original team concept explored human-controlled ultrasound image comparison. My contribution centred on the React poster, side-by-side comparison and export layout. This portfolio edition is a separate, AI-assisted implementation using procedural graphics and a masked box filter. It demonstrates interaction design. It makes no clinical claim and contains no team artwork or survey responses.

[phantom.js](phantom.js) computes two prefix sums to avoid mixing black background pixels into the filtered region. The operation is linear in the image size for any supported radius. Comparisons use a shared source coordinate system. The numeric differences are computed over the full nonzero source mask, even when zoomed.

## Verify

Use Node.js 22 and Python 3.12, without additional packages.

```sh
node --test
python bundle.py --check
```

The tests check seed stability, identity at radius zero, immutable input, boundaries, constant fields and agreement with a direct neighbourhood calculation. To rebuild after changes, run `python bundle.py`.

中文简介 · 理解图像平滑时可能损失的细节。原图和处理图使用同一裁剪范围，导出文件保留参数与合成标识。该演示只用于说明交互设计。
