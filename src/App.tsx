import { ArrowLeftRight } from "lucide-react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { ImageInput } from "./components/ImageInput";
import { ComparisonSettings } from "./components/ComparisonSettings";
import { ComparisonPreview } from "./components/ComparisonPreview";
import { ExportActions } from "./components/ExportActions";
import { useImageInput } from "./hooks/useImageInput";
import { useComparison } from "./hooks/useComparison";
import { usePreferences } from "./hooks/usePreferences";
export default function App() {
  const input = useImageInput();
  const { settings, setSettings, reset, storageError } = usePreferences();
  const { canvas, pending, error } = useComparison(
    input.images.before,
    input.images.after,
    settings,
  );
  const busy = input.busy.before || input.busy.after;
  return (
    <>
      <Header />
      <main>
        <div className="intro">
          <div className="eyebrow">SMALL TOOL. CLEARER CHANGES.</div>
          <h1>
            Show what changed<span>.</span>
          </h1>
          <p>
            Combine two images into a single comparison image. Free, fast, and
            private.
          </p>
        </div>
        <div className="section-heading">
          <h2>
            <span className="step-number">01</span>Add your images
          </h2>
          <span className="desktop-hint">
            Drop, browse, or paste with <kbd>⌘ / Ctrl V</kbd>
          </span>
        </div>
        <div className="inputs-grid">
          {(["before", "after"] as const).map((slot) => (
            <ImageInput
              key={slot}
              slot={slot}
              image={input.images[slot]}
              busy={input.busy[slot]}
              selected={input.selected === slot}
              onSelect={() => input.setSelected(slot)}
              onLoad={(files) => input.loadFiles(slot, files)}
              onRemove={() => input.remove(slot)}
            />
          ))}
          <button
            className="swap-button"
            aria-label="Swap Before and After images"
            title="Swap images"
            onClick={input.swap}
            disabled={busy || (!input.images.before && !input.images.after)}
          >
            <ArrowLeftRight size={17} />
          </button>
        </div>
        {input.error && (
          <p className="notice error-text" role="alert">
            {input.error}
          </p>
        )}
        {storageError && (
          <p className="notice" role="status">
            Your browser cannot save preferences. You can still use all
            comparison tools.
          </p>
        )}
        <div className="section-heading workspace-heading">
          <h2>
            <span className="step-number">02</span>Make it yours
          </h2>
          <span className="desktop-hint">
            A clear comparison, down to the pixel.
          </span>
        </div>
        <div className="workspace">
          <div className="preview-column">
            <ComparisonPreview
              canvas={canvas}
              pending={pending}
              error={error}
            />
            <ExportActions canvas={canvas} disabled={busy} />
            <div className="privacy-note">
              <span className="privacy-dot" />
              Processed on your device. Yours to share.
            </div>
          </div>
          <ComparisonSettings
            settings={settings}
            onChange={setSettings}
            onReset={reset}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
