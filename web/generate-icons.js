const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const sizes = [192, 512];
const outDir = path.join(__dirname, 'public', 'icons');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

sizes.forEach((size) => {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#0f6b3f');
  grad.addColorStop(1, '#065f46');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, size * 0.18);
  ctx.fill();

  // "DTR" text
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${size * 0.32}px Arial`;
  ctx.fillText('DTR', size / 2, size * 0.40);

  // Sub text
  ctx.font = `${size * 0.12}px Arial`;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('SMASSA', size / 2, size * 0.62);

  // Football circle
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = size * 0.015;
  ctx.beginPath();
  ctx.arc(size / 2, size * 0.82, size * 0.08, 0, Math.PI * 2);
  ctx.stroke();

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), buf);
  console.log(`Created icon-${size}.png`);
});

console.log('Done!');
