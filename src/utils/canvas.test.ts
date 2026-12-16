import { describe, expect, it } from "vitest";
import { DEFAULTS } from "../constants/defaults";
import { assertCanvasSize, calculateGeometry } from "./canvas";
const a = { width: 300, height: 200 },
  b = { width: 100, height: 400 };
describe("composition geometry", () => {
  it("calculates horizontal native dimensions and cross-axis alignment", () => {
    const g = calculateGeometry(a, b, { ...DEFAULTS, showLabels: false });
    expect([g.width, g.height]).toEqual([648, 448]);
    expect(g.before.image).toEqual({ x: 24, y: 124, ...a });
    expect(g.after.image).toEqual({ x: 524, y: 24, ...b });
  });
  it("calculates vertical padding and spacing", () => {
    const g = calculateGeometry(a, b, {
      ...DEFAULTS,
      layout: "vertical",
      showLabels: false,
    });
    expect([g.width, g.height]).toEqual([348, 848]);
    expect(g.after.image.x).toBe(124);
    expect(g.after.image.y).toBe(424);
  });
  it("positions labels above unmodified images", () => {
    const g = calculateGeometry(a, b, DEFAULTS, [60, 50]);
    expect(g.before.image.y - g.before.label.y).toBe(78);
    expect(g.before.label.height).toBe(54);
    for (const panel of [g.before, g.after]) {
      expect(panel.image.y - panel.label.y - panel.label.height).toBe(24);
    }
    expect(g.before.image.width / g.before.image.height).toBe(1.5);
    expect(g.after.image.width).toBe(100);
  });
  it("expands panels for long labels and reserves arrow space", () => {
    const g = calculateGeometry(
      a,
      b,
      { ...DEFAULTS, arrow: true, spacing: 0 },
      [500, 50],
    );
    expect(g.width).toBe(744);
    expect(g.after.image.x - g.before.image.x - a.width).toBeGreaterThanOrEqual(
      48,
    );
  });
  it("rejects oversized and invalid geometry without resizing", () => {
    expect(() => assertCanvasSize({ width: 17000, height: 1 })).toThrow();
    expect(() => assertCanvasSize({ width: 5000, height: 5000 })).toThrow();
    expect(() =>
      calculateGeometry({ width: 0, height: 10 }, b, DEFAULTS),
    ).toThrow();
  });
});
