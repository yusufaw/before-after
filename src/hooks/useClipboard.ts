import { useState } from "react";
import { copyCanvas, downloadCanvas } from "../utils/export";
export function useClipboard() {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    error: boolean;
  } | null>(null);
  const run = async (
    action: "copy" | "download",
    canvas: HTMLCanvasElement,
  ) => {
    setBusy(true);
    setFeedback(null);
    try {
      await (action === "copy" ? copyCanvas(canvas) : downloadCanvas(canvas));
      setFeedback({
        message:
          action === "copy"
            ? "Image copied to clipboard."
            : "PNG download started.",
        error: false,
      });
    } catch (e) {
      setFeedback({
        message:
          e instanceof Error ? e.message : "Export failed. Please try again.",
        error: true,
      });
    } finally {
      setBusy(false);
    }
  };
  return { busy, feedback, run };
}
