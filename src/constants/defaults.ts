import type { ComparisonSettings } from "../types/comparison";
export const DEFAULTS: ComparisonSettings = {
  layout: "horizontal",
  beforeLabel: "Before",
  afterLabel: "After",
  showLabels: true,
  fontSize: 30,
  textColor: "#ffffff",
  beforeColor: "#374151",
  afterColor: "#16835d",
  background: "#d0d2d0",
  transparent: false,
  spacing: 200,
  padding: 24,
  arrow: false,
};
export const LIMITS = {
  fontSize: [10, 96],
  spacing: [0, 256],
  padding: [0, 256],
} as const;
