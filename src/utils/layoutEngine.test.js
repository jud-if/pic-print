import { describe, it, expect } from "vitest";
import { getLayout, paginate, cropRect, needsRotation, mmToPx } from "./layoutEngine";

const base = { W: 210, H: 297, margin: 8, gap: 3, mode: "count", count: 4 };

describe("layoutEngine", () => {
  it("calcula 4 fotos en A4", () => {
    const l = getLayout(base);
    expect(l.cells).toHaveLength(4);
    expect(l.w).toBeCloseTo(95.5);
    expect(l.h).toBeCloseTo(139);
  });
  it("calcula cuántas fotos de 50×70 caben", () => {
    expect(getLayout({ ...base, mode: "size", cellW: 50, cellH: 70 }).cells).toHaveLength(9);
  });
  it("no devuelve celdas si la foto no cabe", () => {
    expect(getLayout({ ...base, mode: "size", cellW: 300, cellH: 70 }).cells).toHaveLength(0);
  });
  it("pagina y repite", () => {
    expect(paginate([1, 2, 3, 4, 5], 4, false)).toHaveLength(2);
    expect(paginate([1, 2], 4, true)[1]).toEqual([2, 2, 2, 2]);
  });
  it("recorta al centro y decide el giro", () => {
    expect(cropRect(4000, 3000, 1, 1)).toEqual({ sx: 500, sy: 0, sw: 3000, sh: 3000 });
    expect(needsRotation(4000, 3000, 50, 70)).toBe(true);
    expect(needsRotation(3000, 3000, 50, 70)).toBe(false);
    expect(mmToPx(210)).toBe(2480);
  });
});
