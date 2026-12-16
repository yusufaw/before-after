import { useEffect, useRef, useState } from "react";
import type { ComparisonSettings, InputImage } from "../types/comparison";
import { renderComparison } from "../utils/canvas";
export function useComparison(
  before: InputImage | null,
  after: InputImage | null,
  settings: ComparisonSettings,
) {
  const current = useRef<HTMLCanvasElement | null>(null);
  const [result, setResult] = useState<{
    canvas: HTMLCanvasElement;
    before: InputImage;
    after: InputImage;
    settings: ComparisonSettings;
  } | null>(null);
  const [error, setError] = useState("");
  const ready =
    result?.before === before &&
    result?.after === after &&
    result?.settings === settings;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setError("");
      if (current.current) {
        current.current.width = 0;
        current.current.height = 0;
        current.current = null;
      }
      setResult(null);
      if (!before || !after) return;
      try {
        const canvas = renderComparison(
          before.element,
          after.element,
          settings,
        );
        current.current = canvas;
        setResult({ canvas, before, after, settings });
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Could not generate the comparison.",
        );
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [before, after, settings]);
  useEffect(
    () => () => {
      if (current.current) {
        current.current.width = 0;
        current.current.height = 0;
      }
    },
    [],
  );
  return {
    canvas: ready ? result.canvas : null,
    error,
    pending: !!before && !!after && !ready && !error,
  };
}
