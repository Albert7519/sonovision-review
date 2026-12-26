# SonoVision · Image review prototype

[Try the interactive demo](https://albert7519.github.io/projects/sonovision/)

**Keep the source visible while comparing a filtered view.** This offline teaching prototype renders a synthetic 720 × 432 sector with three circular targets. No patient images, upload flow, server, model weights or external requests.

![Original and smoothed synthetic test pattern](figure.svg)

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
