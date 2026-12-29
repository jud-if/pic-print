import { useState, useEffect, useRef, useCallback } from "react";
import { loadImage } from "../utils/exportEngine";

let serial = 0; // randomUUID no existe en http por red local

export function usePhotos() {
  const [photos, setPhotos] = useState([]);
  const urls = useRef(new Set());
  useEffect(() => () => urls.current.forEach(URL.revokeObjectURL), []);

  const revoke = (url) => { URL.revokeObjectURL(url); urls.current.delete(url); };

  const add = useCallback(async (files) => {
    const images = [...files].filter((f) => f.type.startsWith("image/"));
    const loaded = await Promise.all(images.map(async (file) => {
      const url = URL.createObjectURL(file);
      urls.current.add(url);
      try {
        const img = await loadImage(url);
        return { id: `foto-${++serial}`, url, name: file.name, width: img.naturalWidth, height: img.naturalHeight };
      } catch { revoke(url); return null; } // formato no soportado (p. ej. HEIC)
    }));
    const ok = loaded.filter(Boolean);
    setPhotos((prev) => [...prev, ...ok]);
    return images.length - ok.length;
  }, []);

  const remove = (id) => setPhotos((prev) => {
    prev.filter((p) => p.id === id).forEach((p) => revoke(p.url));
    return prev.filter((p) => p.id !== id);
  });

  const clear = () => { urls.current.forEach(revoke); setPhotos([]); };

  return { photos, add, remove, clear };
}
