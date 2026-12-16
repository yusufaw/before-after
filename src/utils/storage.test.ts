import { expect, it, vi } from "vitest";
import { DEFAULTS } from "../constants/defaults";
import { readPreferences, saveLocal, validatePreferences } from "./storage";
it("provides required defaults", () => {
  expect(DEFAULTS).toMatchObject({
    layout: "horizontal",
    spacing: 200,
    padding: 24,
    fontSize: 30,
    background: "#d0d2d0",
    arrow: false,
    beforeLabel: "Before",
    afterLabel: "After",
    showLabels: true,
  });
});
it("rejects invalid stored preferences", () => {
  for (const input of [
    null,
    [],
    true,
    "bad",
    {
      spacing: -1,
      padding: Infinity,
      fontSize: 0,
      layout: "diagonal",
      background: "url(evil)",
      showLabels: "yes",
    },
  ])
    expect(validatePreferences(input)).toEqual(DEFAULTS);
});
it("keeps valid fields and bounds text", () => {
  expect(
    validatePreferences({
      spacing: 0,
      transparent: true,
      beforeLabel: "x".repeat(200),
    }),
  ).toMatchObject({
    spacing: 0,
    transparent: true,
    beforeLabel: "x".repeat(100),
  });
});
it("survives unavailable or corrupted storage", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => "{broken",
    setItem: () => {
      throw Error();
    },
  });
  expect(readPreferences()).toEqual(DEFAULTS);
  expect(saveLocal("x", "y")).toBe(false);
  vi.unstubAllGlobals();
});
