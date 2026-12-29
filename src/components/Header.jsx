import { Upload } from "lucide-react";

export default function Header({ onUpload }) {
  return (
    <header className="flex items-center justify-between gap-3 border-b bg-white px-4 py-3">
      <h1 className="text-lg font-bold tracking-tight">PicPrint</h1>
      <button onClick={onUpload} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
        <Upload size={16} />Subir fotos
      </button>
    </header>
  );
}
