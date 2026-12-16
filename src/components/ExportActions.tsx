import { Copy, Download, LoaderCircle } from "lucide-react";
import { useClipboard } from "../hooks/useClipboard";
import { canCopyImage } from "../utils/export";
export function ExportActions({
  canvas,
  disabled,
}: {
  canvas: HTMLCanvasElement | null;
  disabled: boolean;
}) {
  const { busy, feedback, run } = useClipboard();
  const copySupported = canCopyImage();
  return (
    <div className="export-area">
      <div className="export-actions">
        <button
          className="button button-secondary"
          disabled={!canvas || disabled || busy || !copySupported}
          onClick={() => canvas && void run("copy", canvas)}
        >
          <Copy size={16} />
          Copy Image
        </button>
        <button
          className="button button-primary"
          disabled={!canvas || disabled || busy}
          onClick={() => canvas && void run("download", canvas)}
        >
          {busy ? <LoaderCircle size={16} /> : <Download size={16} />}Download
          PNG
        </button>
      </div>
      <p
        className={`export-feedback ${feedback?.error ? "error-text" : ""}`}
        role="status"
      >
        {feedback?.message ??
          (!copySupported
            ? "Image copying is unavailable here. You can download the PNG."
            : "Full resolution. No watermark. Ready to share.")}
      </p>
    </div>
  );
}
