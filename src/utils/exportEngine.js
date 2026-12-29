import { jsPDF } from "jspdf";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { DPI, mmToPx, cropRect, needsRotation } from "./layoutEngine";

const PdfPrint = registerPlugin("PdfPrint"); // plugin nativo propio (Android)
const QUALITY = 0.95;

export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image(); // aplica la orientación EXIF
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo leer la imagen"));
    img.src = url;
  });
}

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas"); // nunca se inserta en el DOM
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

// Una celda a 300 DPI: orientación unificada + recorte centrado (o foto completa).
async function renderCell(photo, wMm, hMm, fit) {
  const img = await loadImage(photo.url);
  const cw = mmToPx(wMm), ch = mmToPx(hMm);
  const { canvas, ctx } = makeCanvas(cw, ch);
  const rotate = needsRotation(img.naturalWidth, img.naturalHeight, wMm, hMm);
  const tw = rotate ? ch : cw, th = rotate ? cw : ch;
  ctx.translate(cw / 2, ch / 2);
  if (rotate) ctx.rotate(Math.PI / 2);
  if (fit === "fill") {
    const { sx, sy, sw, sh } = cropRect(img.naturalWidth, img.naturalHeight, tw, th);
    ctx.drawImage(img, sx, sy, sw, sh, -tw / 2, -th / 2, tw, th);
  } else {
    const s = Math.min(tw / img.naturalWidth, th / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  }
  return canvas;
}

// toBlob no escribe la densidad: se fija a 300 DPI en la cabecera JFIF.
async function canvasToJpeg(canvas) {
  const blob = await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Sin memoria para el canvas"))), "image/jpeg", QUALITY));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes[2] === 0xff && bytes[3] === 0xe0) {
    const view = new DataView(bytes.buffer);
    view.setUint8(13, 1); // unidad: puntos por pulgada
    view.setUint16(14, DPI);
    view.setUint16(16, DPI);
  }
  return bytes;
}

/** job = { W, H, layout, pages, fit, guides } */
export async function buildPdf({ W, H, layout, pages, fit, guides }) {
  const orientation = W > H ? "landscape" : "portrait";
  const doc = new jsPDF({ unit: "mm", format: [W, H], orientation, compress: true });
  doc.viewerPreferences({ PrintScaling: "None" });
  const cache = new Map(); // las copias reutilizan el mismo JPEG dentro del PDF

  for (let p = 0; p < pages.length; p++) {
    if (p) doc.addPage([W, H], orientation);
    for (let i = 0; i < layout.cells.length; i++) {
      const photo = pages[p][i];
      if (!photo) continue;
      if (!cache.has(photo.id))
        cache.set(photo.id, await canvasToJpeg(await renderCell(photo, layout.w, layout.h, fit)));
      const { x, y } = layout.cells[i];
      doc.addImage(cache.get(photo.id), "JPEG", x, y, layout.w, layout.h, photo.id);
    }
    if (guides) {
      doc.setDrawColor(153).setLineWidth(0.15);
      layout.cells.forEach(({ x, y }) => doc.rect(x, y, layout.w, layout.h));
    }
    doc.setDrawColor(0).setLineWidth(0.2);
    layout.marks.forEach(([a, b, c, d]) => doc.line(a, b, c, d));
  }
  return doc.output("blob");
}

async function renderPage({ W, H, layout, fit, guides }, photos) {
  const { canvas, ctx } = makeCanvas(mmToPx(W), mmToPx(H));
  const k = DPI / 25.4;
  const cache = new Map();
  for (let i = 0; i < layout.cells.length; i++) {
    const photo = photos[i];
    if (!photo) continue;
    if (!cache.has(photo.id)) cache.set(photo.id, await renderCell(photo, layout.w, layout.h, fit));
    ctx.drawImage(cache.get(photo.id), Math.round(layout.cells[i].x * k), Math.round(layout.cells[i].y * k));
  }
  if (guides) {
    ctx.strokeStyle = "#999"; ctx.lineWidth = 0.15 * k;
    layout.cells.forEach(({ x, y }) => ctx.strokeRect(x * k, y * k, layout.w * k, layout.h * k));
  }
  ctx.strokeStyle = "#000"; ctx.lineWidth = 0.2 * k;
  layout.marks.forEach(([a, b, c, d]) => {
    ctx.beginPath(); ctx.moveTo(a * k, b * k); ctx.lineTo(c * k, d * k); ctx.stroke();
  });
  return canvas;
}

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(",")[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

async function writeNative(blob, path, directory) {
  const data = await toBase64(blob);
  const { uri } = await Filesystem.writeFile({ path, data, directory, recursive: true });
  return uri;
}

function anchorDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Devuelve el texto que se muestra al usuario.
async function saveFile(blob, name) {
  if (!Capacitor.isNativePlatform()) {
    anchorDownload(blob, name);
    return `Descargado: ${name}`;
  }
  try {
    await writeNative(blob, `FotoHoja/${name}`, Directory.Documents);
    return `Guardado en Documentos/FotoHoja/${name}`;
  } catch {
    const uri = await writeNative(blob, name, Directory.Cache);
    await Share.share({ title: name, files: [uri] });
    return "Elige dónde guardar el archivo.";
  }
}

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

export async function downloadPdf(job) {
  return saveFile(await buildPdf(job), `fotohoja-${stamp()}.pdf`);
}

export async function downloadJpegs(job) {
  const id = stamp();
  let message = "";
  for (let p = 0; p < job.pages.length; p++) { // una hoja a la vez para ahorrar memoria
    const bytes = await canvasToJpeg(await renderPage(job, job.pages[p]));
    message = await saveFile(new Blob([bytes], { type: "image/jpeg" }), `fotohoja-${id}-${p + 1}.jpg`);
    await new Promise((r) => setTimeout(r, 300));
  }
  return job.pages.length > 1 ? `${job.pages.length} hojas JPEG exportadas.` : message;
}

let printFrame, printUrl;

export async function printSheets(job) {
  const blob = await buildPdf(job);

  if (Capacitor.isNativePlatform()) {
    const uri = await writeNative(blob, "fotohoja-print.pdf", Directory.Cache);
    try {
      await PdfPrint.print({ path: uri, name: "FotoHoja", widthMm: job.W, heightMm: job.H });
      return "Revisa el tamaño de papel en el diálogo de impresión.";
    } catch {
      await Share.share({ title: "Imprimir FotoHoja", files: [uri] });
      return "Abre el PDF con tu app de impresión.";
    }
  }

  // Los navegadores móviles no imprimen un PDF desde un iframe de forma fiable.
  if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
    anchorDownload(blob, "fotohoja.pdf");
    return "PDF descargado: ábrelo e imprímelo al 100 %.";
  }

  printFrame?.remove();
  if (printUrl) URL.revokeObjectURL(printUrl);
  printUrl = URL.createObjectURL(blob);
  printFrame = document.createElement("iframe");
  printFrame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  printFrame.onload = () => {
    try { printFrame.contentWindow.focus(); printFrame.contentWindow.print(); }
    catch { window.open(printUrl, "_blank"); }
  };
  printFrame.src = printUrl;
  document.body.appendChild(printFrame);
  return "Elige escala 100 % (tamaño real) en el diálogo.";
}
