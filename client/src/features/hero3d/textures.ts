import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/** Every texture in the hero is drawn in code: no image files, nothing copied. */

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return [c, ctx];
}

function finish(c: HTMLCanvasElement, repeat = 1): CanvasTexture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  return t;
}

/** Seeded random, so the table looks the same on every visit. */
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Dark narra planks with wavy grain. */
export function woodTexture(): CanvasTexture {
  const [c, ctx] = canvas(1024, 1024);
  const r = rng(7);
  const planks = 5;
  const pw = c.width / planks;
  for (let p = 0; p < planks; p++) {
    const base = 38 + r() * 10;
    ctx.fillStyle = `hsl(22 45% ${base / 3.4}%)`;
    ctx.fillRect(p * pw, 0, pw, c.height);
    for (let g = 0; g < 70; g++) {
      const x0 = p * pw + r() * pw;
      ctx.strokeStyle = `hsla(20 50% ${8 + r() * 16}% / ${0.15 + r() * 0.3})`;
      ctx.lineWidth = 0.6 + r() * 2.2;
      ctx.beginPath();
      for (let y = 0; y <= c.height; y += 16) {
        const x = x0 + Math.sin(y / (60 + r() * 30) + g) * (4 + r() * 3);
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(p * pw, 0, 3, c.height);
  }
  return finish(c, 2);
}

/** Bamboo strips woven over-under, like a bilao. */
export function weaveTexture(): CanvasTexture {
  const [c, ctx] = canvas(512, 512);
  const n = 16;
  const s = c.width / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const over = (i + j) % 2 === 0;
      const g = ctx.createLinearGradient(
        i * s,
        j * s,
        over ? i * s + s : i * s,
        over ? j * s : j * s + s,
      );
      const light = over ? 70 : 58;
      g.addColorStop(0, `hsl(38 48% ${light - 14}%)`);
      g.addColorStop(0.5, `hsl(40 55% ${light}%)`);
      g.addColorStop(1, `hsl(36 45% ${light - 16}%)`);
      ctx.fillStyle = g;
      ctx.fillRect(i * s, j * s, s, s);
      ctx.strokeStyle = 'rgba(70,45,20,0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(i * s + 0.5, j * s + 0.5, s - 1, s - 1);
    }
  }
  return finish(c, 3);
}

/** Banana leaf: deep green with a pale midrib and fine parallel veins. */
export function leafTexture(): CanvasTexture {
  const [c, ctx] = canvas(512, 256);
  // Leaf outline: pointed at both ends, a little wavy along the edge. Outside stays transparent.
  ctx.beginPath();
  ctx.moveTo(4, c.height / 2);
  for (let x = 0; x <= c.width; x += 8) {
    const w = Math.sin((x / c.width) * Math.PI) ** 0.7 * (c.height / 2 - 6);
    ctx.lineTo(x, c.height / 2 - w - Math.sin(x / 9) * 1.5);
  }
  for (let x = c.width; x >= 0; x -= 8) {
    const w = Math.sin((x / c.width) * Math.PI) ** 0.7 * (c.height / 2 - 6);
    ctx.lineTo(x, c.height / 2 + w + Math.sin(x / 11) * 1.5);
  }
  ctx.closePath();
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#2f6a22');
  g.addColorStop(0.5, '#4a8d33');
  g.addColorStop(1, '#2a5c1d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = 'rgba(220,240,180,0.18)';
  ctx.lineWidth = 1;
  for (let x = -c.height; x < c.width; x += 7) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + c.height * 0.55, c.height / 2);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(225,240,190,0.75)';
  ctx.fillRect(0, c.height / 2 - 3, c.width, 6);
  return finish(c);
}

/** Terracotta for the palayok. */
export function clayTexture(): CanvasTexture {
  const [c, ctx] = canvas(256, 256);
  const r = rng(3);
  ctx.fillStyle = '#8a4527';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '40,15,5' : '190,110,70'},${r() * 0.18})`;
    ctx.fillRect(r() * c.width, r() * c.height, 2, 2);
  }
  return finish(c);
}

/** A soft white puff for steam sprites. */
export function puffTexture(): CanvasTexture {
  const [c, ctx] = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,248,235,0.55)');
  g.addColorStop(0.5, 'rgba(255,248,235,0.18)');
  g.addColorStop(1, 'rgba(255,248,235,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finish(c);
}

/** A light bulb's glow: a hot white core fading out; tint it with the sprite colour. */
export function bulbTexture(): CanvasTexture {
  const [c, ctx] = canvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.3)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return finish(c);
}
