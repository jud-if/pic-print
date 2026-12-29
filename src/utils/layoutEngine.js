// Geometría pura. Todas las medidas en mm; sin DOM ni React.
export const PAPERS = { A4: [210, 297], Carta: [216, 279], Oficio: [216, 330], "10×15 cm": [100, 150] };
export const COUNTS = [1, 2, 4, 6, 8, 9, 12, 16];
export const PRESETS = [["Carnet 3×4", 30, 40], ["5×7 cm", 50, 70], ["6×9 cm", 60, 90], ["10×15 cm", 100, 150]];
export const DPI = 300;
export const MIN_SIDE = 5;

export const mmToPx = (mm) => Math.round((mm * DPI) / 25.4);
export const formatMm = (n) => String(Math.round(n * 10) / 10);
export const parseMm = (s) => Math.max(0, parseFloat(String(s).replace(",", ".")) || 0);

export function getPaper(name, orient) {
  const [a, b] = PAPERS[name];
  return orient === "h" ? [b, a] : [a, b];
}

export const fitCount = (space, size, gap) =>
  size >= MIN_SIDE ? Math.max(0, Math.floor((space + gap + 0.001) / (size + gap))) : 0;

export function getLayout({ W, H, margin, gap, mode, count, cellW, cellH }) {
  const aw = W - 2 * margin, ah = H - 2 * margin;
  let cols, rows, w, h;
  if (mode === "count") {
    let best = Infinity;
    for (let c = 1; c <= count; c++) {
      if (count % c) continue;
      const r = count / c;
      const cw = (aw - gap * (c - 1)) / c, ch = (ah - gap * (r - 1)) / r;
      if (cw <= 0 || ch <= 0) continue;
      // La celda más parecida a la proporción 1:1,4
      const score = Math.abs(Math.log(Math.max(cw / ch, ch / cw) / 1.4));
      if (score < best) { best = score; cols = c; rows = r; w = cw; h = ch; }
    }
  } else {
    w = cellW; h = cellH;
    cols = fitCount(aw, w, gap); rows = fitCount(ah, h, gap);
  }
  if (!cols || !rows) return { cells: [], marks: [], w: w || 0, h: h || 0 };

  const gw = cols * w + (cols - 1) * gap, gh = rows * h + (rows - 1) * gap;
  const ox = (W - gw) / 2, oy = (H - gh) / 2;
  const cells = Array.from({ length: cols * rows }, (_, i) => ({
    x: ox + (i % cols) * (w + gap),
    y: oy + Math.floor(i / cols) * (h + gap),
  }));

  // Marcas de corte en el borde exterior; cada una es [x1, y1, x2, y2]
  const marks = [];
  const lx = ox >= 1 ? Math.min(4, ox) : 3, ly = oy >= 1 ? Math.min(4, oy) : 3;
  const x0 = ox >= 1 ? ox - lx : 0, y0 = oy >= 1 ? oy - ly : 0;
  for (let c = 0; c < cols; c++)
    for (const x of [ox + c * (w + gap), ox + c * (w + gap) + w])
      marks.push([x, y0, x, y0 + ly], [x, H - y0, x, H - y0 - ly]);
  for (let r = 0; r < rows; r++)
    for (const y of [oy + r * (h + gap), oy + r * (h + gap) + h])
      marks.push([x0, y, x0 + lx, y], [W - x0, y, W - x0 - lx, y]);

  return { cells, marks, w, h };
}

// Con "repeat", cada foto llena su propia hoja con copias.
export function paginate(photos, per, repeat) {
  if (!per || !photos.length) return [[]];
  if (repeat) return photos.map((p) => Array(per).fill(p));
  return Array.from({ length: Math.ceil(photos.length / per) }, (_, i) => photos.slice(i * per, (i + 1) * per));
}

// Girar 90° cuando la foto y la celda tienen orientaciones opuestas (las cuadradas no giran).
export const needsRotation = (imgW, imgH, cellW, cellH) => (imgW - imgH) * (cellW - cellH) < 0;

// Recorte centrado: rectángulo de origen con la proporción del destino.
export function cropRect(srcW, srcH, dstW, dstH) {
  const ratio = dstW / dstH;
  const sw = Math.min(srcW, srcH * ratio), sh = Math.min(srcH, srcW / ratio);
  return { sx: (srcW - sw) / 2, sy: (srcH - sh) / 2, sw, sh };
}
