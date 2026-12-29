import { RectangleVertical, RectangleHorizontal } from "lucide-react";
import { Segmented, Slider, Toggle } from "./ui";
import { PAPERS, COUNTS, PRESETS } from "../utils/layoutEngine";

export default function Controls({ settings, update, per, rotatedCount }) {
  const { paper, orient, mode, count, size, margin, gap, fit, guides, repeat } = settings;
  return (
    <aside className="w-full space-y-5 rounded-2xl border bg-white p-4 lg:w-80">
      <Segmented value={mode} onChange={(v) => update({ mode: v })} options={[["count", "Por cantidad"], ["size", "Por tamaño"]]} />

      {mode === "count" ? (
        <div className="grid grid-cols-4 gap-2">
          {COUNTS.map((n) => (
            <button key={n} onClick={() => update({ count: n })}
              className={`rounded-lg border py-2 font-semibold ${n === count ? "border-blue-600 bg-blue-600 text-white" : "bg-white"}`}>{n}</button>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-2">
            {[["w", "Ancho (mm)"], ["h", "Alto (mm)"]].map(([k, label]) => (
              <label key={k} className="min-w-0 flex-1 text-sm">{label}
                <input inputMode="decimal" value={size[k]} onChange={(e) => update({ size: { ...size, [k]: e.target.value } })}
                  className="mt-1 w-full rounded-lg border px-3 py-2" />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(([label, w, h]) => (
              <button key={label} onClick={() => update({ size: { w: String(w), h: String(h) } })} className="rounded-full border px-3 py-1 text-xs">{label}</button>
            ))}
          </div>
          {rotatedCount > per && (
            <button onClick={() => update({ size: { w: size.h, h: size.w } })} className="text-sm font-medium text-blue-700 underline">
              Girando la foto caben {rotatedCount}
            </button>
          )}
        </div>
      )}

      <label className="block text-sm">Papel
        <select value={paper} onChange={(e) => update({ paper: e.target.value })} className="mt-1 w-full rounded-lg border bg-white px-3 py-2">
          {Object.entries(PAPERS).map(([k, [w, h]]) => <option key={k} value={k}>{k} ({w} × {h} mm)</option>)}
        </select>
      </label>
      <Segmented value={orient} onChange={(v) => update({ orient: v })} options={[
        ["v", <><RectangleVertical size={16} />Vertical</>],
        ["h", <><RectangleHorizontal size={16} />Horizontal</>],
      ]} />
      <Segmented value={fit} onChange={(v) => update({ fit: v })} options={[["fill", "Llenar"], ["fit", "Foto completa"]]} />
      <Slider label="Márgenes de hoja" value={margin} onChange={(v) => update({ margin: v })} max={30} />
      <Slider label="Espacio entre fotos" value={gap} onChange={(v) => update({ gap: v })} max={20} />
      <Toggle label="Línea guía en cada foto" on={guides} onChange={(v) => update({ guides: v })} />
      <Toggle label="Llenar cada hoja con copias" on={repeat} onChange={(v) => update({ repeat: v })} />
      {margin < 4 && (
        <p className="text-xs text-amber-700">Muchas impresoras no imprimen los bordes. Con menos de 4 mm de margen puede recortarse algo.</p>
      )}
    </aside>
  );
}
