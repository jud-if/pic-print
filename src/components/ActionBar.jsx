import { Download, FileText, Printer } from "lucide-react";

const secondary = "flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold disabled:opacity-40 sm:flex-none";

export default function ActionBar({ disabled, message, onPdf, onJpeg, onPrint }) {
  return (
    <footer className="sticky bottom-0 border-t bg-white p-3">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-end gap-2">
        <p className="w-full text-center text-xs text-slate-500" aria-live="polite">{message}</p>
        <button disabled={disabled} onClick={onPdf} className={secondary}><FileText size={16} />Descargar PDF</button>
        <button disabled={disabled} onClick={onJpeg} className={secondary}><Download size={16} />Descargar JPEG</button>
        <button disabled={disabled} onClick={onPrint} className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40 sm:w-auto">
          <Printer size={16} />Imprimir ahora
        </button>
      </div>
    </footer>
  );
}
