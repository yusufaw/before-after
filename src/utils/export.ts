export function exportFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `before-after-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}.png`;
}
export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) =>
          blob
            ? resolve(blob)
            : reject(
                new Error(
                  "Image export failed. Try smaller images or free some browser memory.",
                ),
              ),
        "image/png",
      );
    } catch {
      reject(new Error("Image export failed. Please try again."));
    }
  });
}
export async function downloadCanvas(canvas: HTMLCanvasElement) {
  const blob = await canvasToBlob(canvas);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = exportFilename();
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export function canCopyImage() {
  return !!(
    globalThis.isSecureContext &&
    typeof navigator.clipboard?.write === "function" &&
    typeof ClipboardItem !== "undefined"
  );
}
export async function copyCanvas(canvas: HTMLCanvasElement) {
  if (!canCopyImage())
    throw new Error(
      "Image copying is unavailable in this browser. Download the PNG instead.",
    );
  try {
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": canvasToBlob(canvas) }),
    ]);
  } catch {
    throw new Error(
      "Could not copy the image. Allow clipboard access in your browser, or download the PNG.",
    );
  }
}
