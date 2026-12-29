import { Trash2, X } from "lucide-react";

export default function PhotoStrip({ photos, onRemove, onClear }) {
  if (!photos.length) return null;
  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto py-2">
      {photos.map((p) => (
        <div key={p.id} className="relative shrink-0">
          <img src={p.url} alt={p.name} className="h-16 w-16 rounded-md object-cover" />
          <button aria-label={`Quitar ${p.name}`} onClick={() => onRemove(p.id)}
            className="absolute right-0 top-0 rounded-full bg-black/60 p-1 text-white"><X size={12} /></button>
        </div>
      ))}
      <button onClick={onClear} className="flex shrink-0 items-center gap-1 px-2 text-sm text-red-600"><Trash2 size={14} />Quitar todas</button>
    </div>
  );
}
