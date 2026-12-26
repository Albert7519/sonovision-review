const w = 720,
  h = 432;
const src = Phantom.make(w, h);
const canvas = $("scan"),
  ctx = canvas.getContext("2d");
const rects = {
  all: [0, 0, w, h],
  left: [95, 67, w / 2, h / 2],
  right: [245, 20, w / 2, h / 2],
  lower: [210, 158, w / 2, h / 2],
};
let layout = "wipe",
  result;
function bitmap(pixels) {
  const frame = document.createElement("canvas");
  frame.width = w;
  frame.height = h;
  const c = frame.getContext("2d"),
    image = c.createImageData(w, h);
  pixels.forEach((v, i) => {
    image.data[i * 4] = image.data[i * 4 + 1] = image.data[i * 4 + 2] = v;
    image.data[i * 4 + 3] = 255;
  });
  c.putImageData(image, 0, 0);
  return frame;
}
const original = bitmap(src);
function refresh() {
  const r = +$("radius").value;
  const target = Phantom.smooth(src, w, h, r),
    d = Phantom.difference(src, target);
  result = bitmap(target);
  write("rad", r + " px");
  write("windowSize", `${r * 2 + 1} × ${r * 2 + 1}`);
  write("changed", fmt((100 * d.changed) / d.pixels, 1) + "%");
  write("diff", fmt(d.mean));
  draw();
}
function draw() {
  $("output-preview").hidden = true;
  const roi = rects[$("zoom").value],
    ratio = +$("split").value / 100;
  canvas.dataset.layout = layout;
  pressed("mode", layout);
  $("slide").hidden = layout === "pair";
  write("percent", $("split").value + "%");
  ctx.fillStyle = "#030504";
  ctx.fillRect(0, 0, 1440, 864);
  ctx.imageSmoothingEnabled = false;
  if (layout === "wipe") {
    ctx.drawImage(original, ...roi, 0, 0, 1440, 864);
    ctx.save();
    ctx.beginPath();
    ctx.rect(1440 * ratio, 0, 1440, 864);
    ctx.clip();
    ctx.drawImage(result, ...roi, 0, 0, 1440, 864);
    ctx.restore();
    ctx.fillStyle = "#aff8cc";
    ctx.fillRect(1440 * ratio - 2, 0, 4, 864);
    ctx.fillRect(1440 * ratio - 7, 402, 14, 60);
    write("touch", "Drag across the image or use the divider control.");
  } else {
    ctx.drawImage(original, ...roi, 0, 216, 720, 432);
    ctx.drawImage(result, ...roi, 720, 216, 720, 432);
    ctx.fillStyle = "#52605a";
    ctx.fillRect(719, 0, 2, 864);
    write("touch", "Both panels use the same field of view and scale.");
  }
}
function point(e) {
  if (layout !== "wipe") return;
  const box = canvas.getBoundingClientRect();
  $("split").value = Math.round(((e.clientX - box.left) * 100) / box.width);
  draw();
}
canvas.onpointerdown = (e) => {
  if (layout === "wipe") {
    canvas.setPointerCapture(e.pointerId);
    point(e);
  }
};
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) point(e);
};
$("mode").onclick = (e) => {
  if (e.target.matches("button")) {
    layout = e.target.value;
    draw();
  }
};
$("radius").oninput = refresh;
$("zoom").onchange = $("split").oninput = draw;
$("reset").onclick = () => {
  layout = "wipe";
  $("radius").value = 2;
  $("zoom").value = "all";
  $("split").value = 48;
  refresh();
};
$("save").onclick = () => {
  const output = document.createElement("canvas");
  const roi = rects[$("zoom").value];
  output.width = 1520;
  output.height = 628;
  const c = output.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.fillStyle = "#101613";
  c.fillRect(0, 0, 1520, 628);
  c.font = "bold 28px sans-serif";
  c.fillStyle = "#acf0c5";
  c.fillText("SonoVision   /   Synthetic phantom   ·   Teaching demonstration only", 32, 48);
  c.font = "22px monospace";
  c.fillStyle = "white";
  c.fillText("Original", 32, 98);
  c.fillText("Box mean   /   radius " + $("radius").value + " px", 768, 98);
  c.drawImage(original, ...roi, 32, 116, 720, 432);
  c.drawImage(result, ...roi, 768, 116, 720, 432);
  c.fillText(
    "Seed 148   /   Crop [x, y, w, h] = [" + roi.join(", ") + "]   /   Simulated data",
    32,
    595,
  );
  const a = $("download");
  a.href = output.toDataURL("image/png");
  a.download = "sonovision-synthetic-" + $("zoom").value + "-r" + $("radius").value + ".png";
  $("png").src = a.href;
  $("output-preview").hidden = false;
  $("output-preview").scrollIntoView({ block: "center" });
  a.focus({ preventScroll: true });
};
refresh();
