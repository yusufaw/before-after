import type {
  ComparisonSettings,
  Dimensions,
  Geometry,
  Panel,
} from "../types/comparison";
export const MAX_SIDE = 16384;
export const MAX_PIXELS = 16_777_216;
const font = (size: number) => `600 ${size}px system-ui, sans-serif`;
export function calculateGeometry(
  before: Dimensions,
  after: Dimensions,
  s: ComparisonSettings,
  labelWidths: [number, number] = [
    s.beforeLabel.length * s.fontSize,
    s.afterLabel.length * s.fontSize,
  ],
): Geometry {
  for (const d of [before, after])
    if (
      !Number.isSafeInteger(d.width) ||
      !Number.isSafeInteger(d.height) ||
      d.width <= 0 ||
      d.height <= 0
    )
      throw new Error("The image dimensions are invalid.");
  const labelHeight = Math.ceil(s.fontSize * 1.4) + 12;
  const band = s.showLabels ? labelHeight + 24 : 0;
  const widths = [
    Math.max(before.width, s.showLabels ? Math.ceil(labelWidths[0]) + 24 : 0),
    Math.max(after.width, s.showLabels ? Math.ceil(labelWidths[1]) + 24 : 0),
  ];
  const gap = Math.max(s.spacing, s.arrow ? 72 : 0);
  const horizontal = s.layout === "horizontal";
  const contentWidth = horizontal
    ? widths[0] + gap + widths[1]
    : Math.max(...widths);
  const contentHeight = horizontal
    ? Math.max(before.height, after.height) + band
    : before.height + after.height + band * 2 + gap;
  const panel = (d: Dimensions, i: number): Panel => {
    const x =
      s.padding +
      (horizontal
        ? i === 0
          ? 0
          : widths[0] + gap
        : (contentWidth - widths[i]) / 2);
    const y =
      s.padding +
      (horizontal
        ? (Math.max(before.height, after.height) - d.height) / 2
        : i === 0
          ? 0
          : before.height + band + gap);
    return {
      image: {
        x: Math.round(x + (widths[i] - d.width) / 2),
        y: Math.round(y + band),
        ...d,
      },
      label: {
        x: x + widths[i] / 2 - Math.ceil(labelWidths[i] + 24) / 2,
        y,
        width: Math.ceil(labelWidths[i] + 24),
        height: labelHeight,
      },
    };
  };
  return {
    width: Math.ceil(contentWidth + s.padding * 2),
    height: Math.ceil(contentHeight + s.padding * 2),
    before: panel(before, 0),
    after: panel(after, 1),
    arrow: horizontal
      ? {
          x: s.padding + widths[0] + gap / 2,
          y: s.padding + band + (contentHeight - band) / 2,
        }
      : {
          x: s.padding + contentWidth / 2,
          y: s.padding + before.height + band + gap / 2,
        },
  };
}
export function assertCanvasSize(d: Dimensions) {
  if (
    d.width > MAX_SIDE ||
    d.height > MAX_SIDE ||
    d.width * d.height > MAX_PIXELS
  )
    throw new Error(
      "This comparison is too large for reliable browser export (16 megapixels or 16,384 px per side). Use smaller source images or reduce padding and spacing. Images have not been resized.",
    );
}
export function renderComparison(
  before: HTMLImageElement,
  after: HTMLImageElement,
  s: ComparisonSettings,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create an image canvas.");
  ctx.font = font(s.fontSize);
  const geometry = calculateGeometry(
    { width: before.naturalWidth, height: before.naturalHeight },
    { width: after.naturalWidth, height: after.naturalHeight },
    s,
    [ctx.measureText(s.beforeLabel).width, ctx.measureText(s.afterLabel).width],
  );
  assertCanvasSize(geometry);
  try {
    canvas.width = geometry.width;
    canvas.height = geometry.height;
    // Verify the allocated surface, including the far corner, before drawing.
    ctx.fillStyle = "#010203";
    ctx.fillRect(canvas.width - 1, canvas.height - 1, 1, 1);
    if (
      ctx.getImageData(canvas.width - 1, canvas.height - 1, 1, 1).data[3] !==
      255
    )
      throw new Error("allocation");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!s.transparent) {
      ctx.fillStyle = s.background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    for (const [element, p, text, color] of [
      [before, geometry.before, s.beforeLabel, s.beforeColor],
      [after, geometry.after, s.afterLabel, s.afterColor],
    ] as const) {
      if (s.showLabels) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(p.label.x, p.label.y, p.label.width, p.label.height, 6);
        ctx.fill();
        ctx.font = font(s.fontSize);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = s.textColor;
        ctx.fillText(
          text,
          p.label.x + p.label.width / 2,
          p.label.y + p.label.height / 2,
        );
      }
      ctx.drawImage(element, p.image.x, p.image.y);
    }
    if (s.arrow) {
      const { x, y } = geometry.arrow;
      ctx.save();
      ctx.translate(x, y);
      if (s.layout === "vertical") ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(24, 0);
      ctx.moveTo(8, -16);
      ctx.lineTo(24, 0);
      ctx.lineTo(8, 16);
      ctx.stroke();
      ctx.restore();
    }
    return canvas;
  } catch {
    canvas.width = 0;
    canvas.height = 0;
    throw new Error(
      "The browser could not render this image. Try smaller source images or close other tabs to free memory.",
    );
  }
}
