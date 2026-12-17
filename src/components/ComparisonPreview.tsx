import { useEffect, useRef, useState } from "react";
import {
  ScanLine,
  Columns2,
  Maximize2,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";
import { usePreviewGestures } from "../hooks/usePreviewGestures";
interface Props {
  canvas: HTMLCanvasElement | null;
  pending: boolean;
  error: string;
}
export function ComparisonPreview({ canvas, pending, error }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const expandedHost = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [fit, setFit] = useState(1);

  useEffect(() => {
    if (!expanded) return;
    const modal = dialog.current;
    const trigger = expandButton.current;
    const stage = viewport.current;
    if (!modal || !stage || !canvas) return;
    modal.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const measure = () =>
      setFit(
        Math.min(
          (stage.clientWidth - 48) / canvas.width,
          (stage.clientHeight - 48) / canvas.height,
          1,
        ),
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => {
      observer.disconnect();
      modal.close();
      trigger?.focus();
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded, canvas]);

  useEffect(() => {
    const node = expanded ? expandedHost.current : host.current;
    if (!node || !canvas) return;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Generated Before and After comparison");
    node.appendChild(canvas);
    return () => canvas.remove();
  }, [canvas, expanded]);
  usePreviewGestures(viewport, expandedHost, canvas, expanded, fit, setZoom);
  const scale = zoom ?? fit;
  const changeZoom = (factor: number) =>
    setZoom(Math.max(0.1, Math.min(4, scale * factor)));
  return (
    <section className="preview-panel panel" aria-labelledby="preview-title">
      <div className="panel-heading">
        <h2 id="preview-title">
          <ScanLine size={17} />
          Live preview
        </h2>
        <div className="preview-heading-actions">
          <span className="live-badge">
            <span />
            {pending ? "Updating" : "Local only"}
          </span>
          <button
            ref={expandButton}
            className="preview-control"
            disabled={!canvas}
            onClick={() => {
              setZoom(null);
              setExpanded(true);
            }}
            aria-haspopup="dialog"
          >
            <Maximize2 size={14} /> Expand
          </button>
        </div>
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
      <dialog
        ref={dialog}
        className="preview-dialog"
        aria-labelledby="expanded-preview-title"
        onCancel={() => setExpanded(false)}
      >
        <div className="expanded-preview-layout">
          <div className="expanded-preview-heading">
            <h2 id="expanded-preview-title">Live preview</h2>
            <button
              className="preview-control"
              aria-label="Close expanded preview"
              onClick={() => setExpanded(false)}
            >
              <X size={18} />
            </button>
          </div>
          <div
            className="preview-zoom-controls"
            role="group"
            aria-label="Preview zoom"
          >
            <button
              className="preview-control"
              aria-label="Zoom out"
              disabled={scale <= 0.1}
              onClick={() => changeZoom(1 / 1.25)}
            >
              <ZoomOut size={18} />
            </button>
            <output aria-live="polite" aria-label="Zoom level">
              {Math.round(scale * 100)}%
            </output>
            <button
              className="preview-control"
              aria-label="Zoom in"
              disabled={scale >= 4}
              onClick={() => changeZoom(1.25)}
            >
              <ZoomIn size={18} />
            </button>
            <button
              className="preview-control"
              aria-pressed={zoom === null}
              onClick={() => setZoom(null)}
            >
              Fit
            </button>
            <button
              className="preview-control"
              aria-label="Actual size (100%)"
              aria-pressed={zoom === 1}
              onClick={() => setZoom(1)}
            >
              100%
            </button>
          </div>
          <div
            ref={viewport}
            className="expanded-preview-stage checkerboard"
            tabIndex={0}
            role="region"
            aria-label="Scrollable comparison preview"
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              const directions: Record<string, [number, number]> = {
                ArrowLeft: [-80, 0],
                ArrowRight: [80, 0],
                ArrowUp: [0, -80],
                ArrowDown: [0, 80],
              };
              const direction = directions[event.key];
              if (!direction) return;
              event.preventDefault();
              event.currentTarget.scrollBy(direction[0], direction[1]);
            }}
          >
            <div className="expanded-preview-surface">
              <div
                ref={expandedHost}
                className="expanded-canvas-host"
                style={
                  canvas
                    ? {
                        width: canvas.width * scale,
                        height: canvas.height * scale,
                      }
                    : undefined
                }
              />
            </div>
          </div>
          <p className="expanded-preview-hint">
            Pinch to zoom. Scroll to explore. Press Esc to close.
          </p>
        </div>
      </dialog>
    </section>
  );
}
