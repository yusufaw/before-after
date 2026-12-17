import { useEffect, type RefObject } from "react";
import { flushSync } from "react-dom";

export function usePreviewGestures(
  viewport: RefObject<HTMLDivElement | null>,
  host: RefObject<HTMLDivElement | null>,
  canvas: HTMLCanvasElement | null,
  expanded: boolean,
  fit: number,
  onZoom: (scale: number) => void,
) {
  useEffect(() => {
    const stage = viewport.current;
    const content = host.current;
    if (!expanded || !canvas || !stage || !content) return;
    let pinch: {
      distance: number;
      scale: number;
      x: number;
      y: number;
    } | null = null;
    const minimum = Math.min(0.1, fit);
    const distance = (a: Touch, b: Touch) =>
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const zoomAt = (
      scale: number,
      x: number,
      y: number,
      anchorX: number,
      anchorY: number,
    ) => {
      const next = Math.max(minimum, Math.min(4, scale));
      flushSync(() => onZoom(next));
      const rect = content.getBoundingClientRect();
      stage.scrollBy(
        rect.left + anchorX * next - x,
        rect.top + anchorY * next - y,
      );
    };
    const start = (event: TouchEvent) => {
      pinch = null;
      if (event.touches.length !== 2) return;
      event.preventDefault();
      const [a, b] = [event.touches[0], event.touches[1]];
      const span = distance(a, b);
      if (span === 0) return;
      const rect = content.getBoundingClientRect();
      const scale = rect.width / canvas.width;
      pinch = {
        distance: span,
        scale,
        x: ((a.clientX + b.clientX) / 2 - rect.left) / scale,
        y: ((a.clientY + b.clientY) / 2 - rect.top) / scale,
      };
    };
    const move = (event: TouchEvent) => {
      if (!pinch || event.touches.length !== 2) return;
      event.preventDefault();
      const [a, b] = [event.touches[0], event.touches[1]];
      zoomAt(
        (pinch.scale * distance(a, b)) / pinch.distance,
        (a.clientX + b.clientX) / 2,
        (a.clientY + b.clientY) / 2,
        pinch.x,
        pinch.y,
      );
    };
    const cancel = () => {
      pinch = null;
    };
    const wheel = (event: WheelEvent) => {
      // Trackpad pinches are delivered as Ctrl+wheel in supporting browsers.
      if (!event.ctrlKey) return;
      event.preventDefault();
      const rect = content.getBoundingClientRect();
      const scale = rect.width / canvas.width;
      zoomAt(
        scale * Math.exp(-event.deltaY * 0.01),
        event.clientX,
        event.clientY,
        (event.clientX - rect.left) / scale,
        (event.clientY - rect.top) / scale,
      );
    };
    stage.addEventListener("touchstart", start, { passive: false });
    stage.addEventListener("touchmove", move, { passive: false });
    stage.addEventListener("touchend", start, { passive: false });
    stage.addEventListener("touchcancel", cancel);
    stage.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancel();
      stage.removeEventListener("touchstart", start);
      stage.removeEventListener("touchmove", move);
      stage.removeEventListener("touchend", start);
      stage.removeEventListener("touchcancel", cancel);
      stage.removeEventListener("wheel", wheel);
    };
  }, [viewport, host, canvas, expanded, fit, onZoom]);
}
