import { useEffect, useRef } from "react";
import { ScanLine, Columns2, Maximize2 } from "lucide-react";
interface Props {
  canvas: HTMLCanvasElement | null;
  pending: boolean;
  error: string;
}
export function ComparisonPreview({ canvas, pending, error }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    if (!node || !canvas) return;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Generated Before and After comparison");
    node.appendChild(canvas);
    return () => canvas.remove();
  }, [canvas]);
  return (
    <section className="preview-panel panel" aria-labelledby="preview-title">
      <div className="panel-heading">
        <h2 id="preview-title">
          <ScanLine size={17} />
          Live preview
        </h2>
        <span className="live-badge">
          <span />
          {pending ? "Updating" : "Local only"}
        </span>
      </div>
      <div className="preview-stage checkerboard">
        {canvas ? (
          <div className="canvas-host" ref={host} />
        ) : (
          <div className="preview-empty">
            <span className="preview-symbol">
              <Columns2 size={32} strokeWidth={1.2} />
            </span>
            <h3>
              {error
                ? "Unable to create comparison"
                : pending
                  ? "Preparing your comparison…"
                  : "A little before. A little after."}
            </h3>
            <p>{error || "Add both images to see your comparison here."}</p>
            {!error && !pending && (
              <span className="preview-hint">Your changes, side by side.</span>
            )}
          </div>
        )}
      </div>
      <div className="preview-bottom">
        <span>
          <Maximize2 size={13} />
          {canvas
            ? `${canvas.width.toLocaleString()} × ${canvas.height.toLocaleString()} px`
            : "Original resolution"}
        </span>
        <span>PNG · Lossless</span>
      </div>
    </section>
  );
}
