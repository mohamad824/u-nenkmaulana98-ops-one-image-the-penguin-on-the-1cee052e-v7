import * as fs from "node:fs";
import * as zlib from "node:zlib";
import { Buffer } from "node:buffer";

const W = 1024, H = 1024;

type RGB = [number, number, number];
const img = Buffer.alloc(W * H * 4);

function setPx(x: number, y: number, r: number, g: number, b: number, a = 255) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  img[i] = r; img[i + 1] = g; img[i + 2] = b; img[i + 3] = a;
}

function fillBg() {
  // teal night sky gradient
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = y / H;
      const r = Math.round(10 + 20 * t);
      const g = Math.round(40 + 60 * t);
      const b = Math.round(80 + 90 * t);
      setPx(x, y, r, g, b);
    }
  }
}

function circle(cx: number, cy: number, rad: number, color: RGB, outline?: RGB, ow = 0) {
  for (let y = Math.floor(cy - rad - ow); y <= Math.ceil(cy + rad + ow); y++) {
    for (let x = Math.floor(cx - rad - ow); x <= Math.ceil(cx + rad + ow); x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= rad) setPx(x, y, color[0], color[1], color[2]);
      else if (outline && d <= rad + ow) setPx(x, y, outline[0], outline[1], outline[2]);
    }
  }
}

function rect(x0: number, y0: number, x1: number, y1: number, color: RGB) {
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y1)); y++)
    for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x1)); x++)
      setPx(x, y, color[0], color[1], color[2]);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, color: RGB) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPx(x, y, color[0], color[1], color[2]);
    }
}

function main() {
  fillBg();
  // moon with highlight
  circle(820, 180, 90, [250, 240, 200]);
  circle(795, 155, 25, [255, 252, 235]);
  // stars
  const stars = [[100, 120], [200, 80], [300, 150], [50, 250], [900, 100], [700, 60]];
  for (const [sx, sy] of stars) circle(sx, sy, 3, [255, 250, 230]);

  // lighthouse right side, tall chunky
  const lhX = 780, lhW = 180;
  // stripes
  for (let y = 280; y < 920; y++) {
    const band = Math.floor((y - 280) / 40);
    const red = band % 2 === 0;
    const col: RGB = red ? [200, 60, 50] : [245, 245, 240];
    rect(lhX - lhW / 2, y, lhX + lhW / 2, y + 1, col);
  }
  // lamp room top
  rect(lhX - lhW / 2 - 10, 230, lhX + lhW / 2 + 10, 280, [230, 200, 120]);
  circle(lhX, 200, 40, [255, 230, 120]);
  // beam
  for (let i = 0; i < 200; i++) {
    const a = 0.05;
    for (let j = 0; j < 60; j++) {
      const x = lhX - 40 - i;
      const y = 200 + (j - 30);
      if (x >= 0) setPx(x, y, 255, 230, 120);
    }
  }
  // door
  rect(lhX - 30, 880, lhX + 30, 920, [80, 50, 30]);

  // rocky foreground
  rect(0, 920, W, H, [40, 50, 55]);
  for (let i = 0; i < 40; i++) circle(50 + i * 25, 940 + (i % 3) * 8, 12, [60, 70, 75]);

  // waves + boats
  for (let y = 900; y < 920; y++) rect(0, y, W, y + 1, [30, 120, 150]);
  // boats
  for (const bx of [220, 460]) {
    rect(bx - 30, 895, bx + 30, 905, [200, 180, 140]);
    rect(bx - 5, 870, bx + 5, 895, [200, 180, 140]);
    // sail with closed eye
    rect(bx + 5, 875, bx + 40, 900, [240, 240, 230]);
    // closed eye on sail
    rect(bx + 15, 882, bx + 30, 884, [40, 40, 40]);
  }

  // penguin huge centre
  const px = 480, py = 620;
  // body
  ellipse(px, py, 180, 230, [30, 30, 40]);
  // belly
  ellipse(px, py + 30, 95, 130, [245, 245, 240]);
  // head
  circle(px, py - 170, 135, [30, 30, 40]);
  // face white
  ellipse(px, py - 150, 70, 60, [245, 245, 240]);
  // eyes (sleepy half closed)
  rect(px - 45, py - 175, px - 15, py - 168, [20, 20, 20]);
  rect(px + 15, py - 175, px + 45, py - 168, [20, 20, 20]);
  // beak
  rect(px - 12, py - 150, px + 12, py - 135, [255, 170, 60]);
  // coral scarf
  rect(px - 130, py - 80, px + 130, py - 40, [240, 110, 90]);
  // flippers
  // left holding thermos
  ellipse(px - 170, py + 20, 40, 90, [30, 30, 40]);
  // thermos red
  rect(px - 200, py - 30, px - 150, py + 40, [200, 50, 50]);
  circle(px - 175, py - 35, 18, [200, 50, 50]);
  // steam
  circle(px - 180, py - 70, 6, [240, 240, 250]);
  circle(px - 165, py - 85, 5, [240, 240, 250]);
  // right turning crank
  ellipse(px + 170, py + 20, 40, 90, [30, 30, 40]);
  // crank (brass)
  circle(px - 260, py + 60, 35, [200, 160, 60]);
  circle(px - 260, py + 60, 12, [120, 90, 30]);

  fs.mkdirSync("/output", { recursive: true });
  // PNG encode
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  function chunk(type: string, data: Buffer) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const t = Buffer.from(type, "ascii");
    const crcBuf = Buffer.concat([t, data]);
    // crc32
    let crc = 0xffffffff;
    for (let i = 0; i < crcBuf.length; i++) {
      crc ^= crcBuf[i];
      for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xEDB88320 * (crc & 1));
    }
    crc = (crc ^ 0xffffffff) >>> 0;
    const c = Buffer.alloc(4); c.writeUInt32BE(crc);
    return Buffer.concat([len, t, data, c]);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0;
    img.copy(raw, y * (1 + W * 4) + 1, y * W * 4, (y + 1) * W * 4);
  }
  const idat = zlib.deflateSync(raw);
  const png = Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
  fs.writeFileSync("/output/entry.png", png);
  fs.chmodSync("/output/entry.png", 0o644);
}

main();
console.log("done");
