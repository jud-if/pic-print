import { formatMm, needsRotation } from "../utils/layoutEngine";

function Photo({ photo, x, y, w, h, fit }) {
  const rotate = needsRotation(photo.width, photo.height, w, h);
  const image = (
    <image href={photo.url} width="100%" height="100%"
      preserveAspectRatio={`xMidYMid ${fit === "fill" ? "slice" : "meet"}`} />
  );
  return rotate ? (
    <g transform={`translate(${x + w} ${y}) rotate(90)`}><svg width={h} height={w}>{image}</svg></g>
  ) : (
    <svg x={x} y={y} width={w} height={h}>{image}</svg>
  );
}

function EmptyCell({ x, y, w, h, onPick }) {
  const fs = Math.min(w / 10, h / 4, 6);
  return (
    <g onClick={onPick} style={{ cursor: "pointer" }}>
      <rect x={x} y={y} width={w} height={h} fill="#eff6ff" stroke="#93c5fd" strokeWidth="0.4" strokeDasharray="2 1.5" />
      <text textAnchor="middle" fill="#1e40af" fontSize={fs} fontWeight="600">
        <tspan x={x + w / 2} y={y + h / 2}>{formatMm(w)} × {formatMm(h)} mm</tspan>
        <tspan x={x + w / 2} dy={fs * 1.3} fontWeight="400">{+(w / 10).toFixed(2)} × {+(h / 10).toFixed(2)} cm</tspan>
      </text>
    </g>
  );
}

export default function SheetPreview({ W, H, layout, photos, fit, guides, onPick }) {
  const { w, h } = layout;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bg-white shadow-xl" role="img" aria-label="Vista previa de la hoja"
      style={{ width: `min(100%, ${(70 * W) / H}vh)`, aspectRatio: `${W} / ${H}` }}>
      {layout.cells.map(({ x, y }, i) => (
        <g key={i}>
          {photos[i]
            ? <Photo photo={photos[i]} x={x} y={y} w={w} h={h} fit={fit} />
            : <EmptyCell x={x} y={y} w={w} h={h} onPick={onPick} />}
          {guides && <rect x={x} y={y} width={w} height={h} fill="none" stroke="#999" strokeWidth="0.3" />}
        </g>
      ))}
      {layout.marks.map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#000" strokeWidth="0.25" />)}
    </svg>
  );
}
