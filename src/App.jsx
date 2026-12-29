import { useState, useRef } from "react";
import Header from "./components/Header";
import SheetPreview from "./components/SheetPreview";
import PageNav from "./components/PageNav";
import PhotoStrip from "./components/PhotoStrip";
import Controls from "./components/Controls";
import ActionBar from "./components/ActionBar";
import { usePhotos } from "./hooks/usePhotos";
import { getPaper, getLayout, paginate, fitCount, parseMm, formatMm } from "./utils/layoutEngine";
import { downloadPdf, downloadJpegs, printSheets } from "./utils/exportEngine";

const DEFAULTS = {
  paper: "A4", orient: "v", mode: "count", count: 4, size: { w: "50", h: "70" },
  margin: 8, gap: 3, fit: "fill", guides: false, repeat: false,
};

export default function App() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const input = useRef(null);
  const { photos, add, remove, clear } = usePhotos();

  const { paper, orient, mode, count, size, margin, gap, fit, guides, repeat } = settings;
  const update = (patch) => { setSettings((s) => ({ ...s, ...patch })); setMessage(""); };

  const [W, H] = getPaper(paper, orient);
  const layout = getLayout({ W, H, margin, gap, mode, count, cellW: parseMm(size.w), cellH: parseMm(size.h) });
  const per = layout.cells.length;
  const pages = paginate(photos, per, repeat);
  const current = Math.min(page, pages.length - 1);
  const rotatedCount = mode === "size"
    ? fitCount(W - 2 * margin, parseMm(size.h), gap) * fitCount(H - 2 * margin, parseMm(size.w), gap)
    : 0;

  const addFiles = async (files) => {
    const failed = await add(files);
    setMessage(failed ? `${failed} archivo(s) no se pudieron leer. Usa JPG, PNG o WebP.` : "");
  };
  const pick = () => input.current.click();

  const run = async (action) => {
    setBusy(true);
    setMessage("Preparando a 300 DPI…");
    try {
      setMessage(await action({ W, H, layout, pages, fit, guides }));
    } catch (error) {
      console.error(error);
      setMessage("No se pudo exportar. Prueba con menos fotos.");
    }
    setBusy(false);
  };

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-800"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
    >
      <Header onUpload={pick} />
      <input ref={input} type="file" accept="image/*" multiple className="hidden"
        onChange={(e) => { addFiles([...e.target.files]); e.target.value = ""; }} />

      <div className="mx-auto flex max-w-6xl flex-col gap-4 p-4 lg:flex-row">
        <main className="flex min-w-0 flex-1 flex-col items-center gap-3">
          <p className="text-sm text-slate-500 tabular-nums">
            {paper}, {W} × {H} mm. {per
              ? `${per} por hoja de ${formatMm(layout.w)} × ${formatMm(layout.h)} mm`
              : "La foto no cabe: reduce el tamaño o los márgenes."}
          </p>
          <SheetPreview W={W} H={H} layout={layout} photos={pages[current]} fit={fit} guides={guides} onPick={pick} />
          <PageNav current={current} total={pages.length} onChange={setPage} />
          <PhotoStrip photos={photos} onRemove={remove} onClear={clear} />
        </main>
        <Controls settings={settings} update={update} per={per} rotatedCount={rotatedCount} />
      </div>

      <ActionBar
        disabled={busy || !per || !photos.length}
        message={message || (photos.length ? "" : "Sube fotos para descargar o imprimir.")}
        onPdf={() => run(downloadPdf)}
        onJpeg={() => run(downloadJpegs)}
        onPrint={() => run(printSheets)}
      />
    </div>
  );
}
