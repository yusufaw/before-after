import { DEFAULTS, LIMITS } from "../constants/defaults";
import type { ComparisonSettings, Theme } from "../types/comparison";
export const SETTINGS_KEY = "beforeafter.settings.v1";
export const THEME_KEY = "beforeafter.theme.v1";
export function validatePreferences(value: unknown): ComparisonSettings {
  const result = { ...DEFAULTS };
  if (!value || typeof value !== "object" || Array.isArray(value))
    return result;
  const input = value as Record<string, unknown>;
  if (input.layout === "horizontal" || input.layout === "vertical")
    result.layout = input.layout;
  for (const key of ["beforeLabel", "afterLabel"] as const)
    if (typeof input[key] === "string") result[key] = input[key].slice(0, 100);
  for (const key of ["showLabels", "transparent", "arrow"] as const)
    if (typeof input[key] === "boolean") result[key] = input[key];
  for (const key of [
    "textColor",
    "beforeColor",
    "afterColor",
    "background",
  ] as const)
    if (typeof input[key] === "string" && /^#[0-9a-f]{6}$/i.test(input[key]))
      result[key] = input[key];
  for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    const n = input[key];
    const [min, max] = LIMITS[key];
    if (typeof n === "number" && Number.isInteger(n) && n >= min && n <= max)
      result[key] = n;
  }
  return result;
}
export function readPreferences(): ComparisonSettings {
  try {
    return validatePreferences(
      JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null"),
    );
  } catch {
    return { ...DEFAULTS };
  }
}
export function readTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}
export function saveLocal(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
