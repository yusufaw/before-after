import type { InputImage } from "../types/comparison";
import { assertCanvasSize } from "./canvas";
export async function decodeImage(file: File): Promise<InputImage> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
    throw new Error("Choose a PNG, JPEG, or WebP image.");
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const valid =
    file.type === "image/png"
      ? [137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => b[i] === n)
      : file.type === "image/jpeg"
        ? b[0] === 255 && b[1] === 216 && b[2] === 255
        : String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
          String.fromCharCode(...b.slice(8, 12)) === "WEBP";
  if (!valid)
    throw new Error("This file is not a valid PNG, JPEG, or WebP image.");
  const url = URL.createObjectURL(file);
  const element = new Image();
  try {
    element.src = url;
    await element.decode();
    const dimensions = {
      width: element.naturalWidth,
      height: element.naturalHeight,
    };
    if (!dimensions.width || !dimensions.height) throw new Error("decode");
    assertCanvasSize(dimensions);
    return { ...dimensions, url, element, name: file.name || "Pasted image" };
  } catch (error) {
    URL.revokeObjectURL(url);
    element.src = "";
    if (error instanceof Error && error.message.includes("too large"))
      throw error;
    throw new Error(
      "This image could not be decoded. Try another file or re-export it as PNG.",
      { cause: error },
    );
  }
}
export function releaseImage(image: InputImage | null) {
  if (image) {
    URL.revokeObjectURL(image.url);
    image.element.src = "";
  }
}
