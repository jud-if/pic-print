import { ChevronLeft, ChevronRight } from "lucide-react";

const btn = "rounded-full border bg-white p-2 disabled:opacity-30";

export default function PageNav({ current, total, onChange }) {
  if (total < 2) return null;
  return (
    <div className="flex items-center gap-4 text-sm">
      <button aria-label="Hoja anterior" disabled={!current} onClick={() => onChange(current - 1)} className={btn}><ChevronLeft size={18} /></button>
      Hoja {current + 1} de {total}
      <button aria-label="Hoja siguiente" disabled={current === total - 1} onClick={() => onChange(current + 1)} className={btn}><ChevronRight size={18} /></button>
    </div>
  );
}
