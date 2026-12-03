/**
 * 生成登录页「扫码验证」二维码（静态 SVG，运行时零依赖）
 * ------------------------------------------------------------------
 * 生成器：.run/vendor/qrcode.cjs —— Kazuhiko Arase, MIT License
 * 用法：node .run/gen-login-qrcode.cjs
 * 产物：public/login-qrcode.svg（构建时由 Vite 复制到 dist 根目录）
 */
const fs = require('fs');
const path = require('path');

const lib = require('./vendor/qrcode.cjs');
const qrcode = typeof lib === 'function' ? lib : lib.qrcode;

// 扫码内容：平台访问地址（真实可扫描，不是装饰性图案）
const TEXT = 'https://wadecheung-sys.github.io/energy-2611/';

const qr = qrcode(0, 'M');
qr.addData(TEXT);
qr.make();

const count = qr.getModuleCount();
const quiet = 4; // 静区 4 模块
const size = count + quiet * 2;

let rects = '';
for (let row = 0; row < count; row += 1) {
  for (let col = 0; col < count; col += 1) {
    if (qr.isDark(row, col)) {
      rects += `<rect x="${col + quiet}" y="${row + quiet}" width="1" height="1"/>`;
    }
  }
}

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">` +
  `<rect width="${size}" height="${size}" fill="#ffffff"/>` +
  `<g fill="#0b1a2f">${rects}</g>` +
  `</svg>`;

const out = path.resolve(__dirname, '../public/login-qrcode.svg');
fs.writeFileSync(out, svg, 'utf8');

console.log(JSON.stringify({ text: TEXT, modules: count, viewBox: size, darkModules: (rects.match(/<rect/g) || []).length, bytes: Buffer.byteLength(svg), out }));
