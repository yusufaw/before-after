import { useId, useRef, useState } from "react";
import { ImagePlus, RefreshCw, X, Clipboard } from "lucide-react";
import type { InputImage, Slot } from "../types/comparison";
interface Props {
  slot: Slot;
  image: InputImage | null;
  selected: boolean;
  busy: boolean;
  onSelect: () => void;
  onLoad: (files: File[]) => void;
  onRemove: () => void;
}
export function ImageInput({
  slot,
  image,
  selected,
  busy,
  onSelect,
  onLoad,
  onRemove,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const id = useId();
  const label = slot === "before" ? "Before" : "After";
  return (
    <section
      className={`input-card ${selected ? "selected" : ""} ${dragging ? "dragging" : ""}`}
      aria-labelledby={id}
      onFocusCapture={onSelect}
      onClick={onSelect}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        onSelect();
        const files = Array.from(e.dataTransfer.files);
        if (files.length) onLoad(files);
      }}
    >
      <div className="input-heading">
        <h2 id={id}>
          <span className={`slot-dot ${slot}`} />
          {label}
        </h2>
        <span className="input-meta">
          {busy
            ? "Opening image…"
            : image
              ? `${image.width.toLocaleString()} × ${image.height.toLocaleString()} px`
              : "No image selected"}
        </span>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple={slot === "before"}
        aria-label={`Choose ${label} image`}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onLoad(files);
          e.target.value = "";
        }}
      />
      <button
        className={`dropzone ${image ? "has-image checkerboard" : ""}`}
        aria-label={image ? `Replace ${label} image` : `Upload ${label} image`}
        onClick={() => input.current?.click()}
        disabled={busy}
      >
        {image ? (
          <img src={image.url} alt={`${label}: ${image.name}`} />
        ) : (
          <>
            <span className="upload-icon">
              <ImagePlus size={24} strokeWidth={1.5} />
            </span>
            <strong>
              Click to upload <span>or drag and drop</span>
            </strong>
            <span className="file-types">
              {slot === "before"
                ? "Choose up to 2 images · First Before, second After"
                : "PNG, JPG, or WebP · Original quality"}
            </span>
          </>
        )}
      </button>
      <div className="input-bottom">
        {image ? (
          <>
            <span className="filename" title={image.name}>
              {image.name}
            </span>
            <div className="flex gap-1">
              <button
                className="icon-button"
                title={`Replace ${label}`}
                aria-label={`Replace ${label}`}
                onClick={() => input.current?.click()}
                disabled={busy}
              >
                <RefreshCw size={14} />
              </button>
              <button
                className="icon-button"
                title={`Remove ${label}`}
                aria-label={`Remove ${label}`}
                onClick={onRemove}
              >
                <X size={16} />
              </button>
            </div>
          </>
        ) : (
          <span>
            <Clipboard size={13} />
            {selected
              ? "Selected — paste an image here"
              : "Select here, then paste an image"}
          </span>
        )}
      </div>
    </section>
  );
}
