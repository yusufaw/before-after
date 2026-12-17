import { Columns2, Rows2, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { ComparisonSettings as Settings } from "../types/comparison";
import { LIMITS } from "../constants/defaults";
interface Props {
  settings: Settings;
  onChange: (settings: Settings) => void;
  onReset: () => void;
}
export function ComparisonSettings({ settings: s, onChange, onReset }: Props) {
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    onChange({ ...s, [key]: value });
  const color = (
    key: "beforeColor" | "afterColor" | "textColor" | "background",
    label: string,
  ) => (
    <label className="color-field">
      <span>{label}</span>
      <span className="color-value">
        <input
          type="color"
          aria-label={label}
          value={s[key]}
          onChange={(e) => update(key, e.target.value)}
        />
        <span>{s[key].toUpperCase()}</span>
      </span>
    </label>
  );
  const slider = (key: keyof typeof LIMITS, label: string) => (
    <label className="slider-field">
      <span>
        {label}
        <output>
          {s[key]} <span>px</span>
        </output>
      </span>
      <input
        aria-label={label}
        type="range"
        min={LIMITS[key][0]}
        max={LIMITS[key][1]}
        value={s[key]}
        onChange={(e) => update(key, Number(e.target.value))}
      />
    </label>
  );
  return (
    <section className="settings-panel panel" aria-labelledby="settings-title">
      <div className="panel-heading">
        <h2 id="settings-title">
          <SlidersHorizontal size={16} />
          Customize
        </h2>
        <button className="reset-button" onClick={onReset}>
          <RotateCcw size={13} />
          Reset to defaults
        </button>
      </div>
      <div className="settings-body">
        <div className="setting-group">
          <fieldset>
            <legend>Layout</legend>
            <div className="segmented">
              {(
                [
                  { value: "horizontal", Icon: Columns2 },
                  { value: "vertical", Icon: Rows2 },
                ] as const
              ).map(({ value, Icon }) => (
                <button
                  key={value}
                  aria-pressed={s.layout === value}
                  onClick={() => update("layout", value)}
                >
                  <Icon size={16} />
                  {value === "horizontal" ? "Horizontal" : "Vertical"}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="setting-group">
          <h3>Labels</h3>
          <label className="toggle-field">
            <span>Show labels</span>
            <input
              className="switch"
              type="checkbox"
              checked={s.showLabels}
              onChange={(e) => update("showLabels", e.target.checked)}
            />
          </label>
          <fieldset disabled={!s.showLabels} className="label-options">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-field">
                Before label
                <input
                  maxLength={100}
                  value={s.beforeLabel}
                  onChange={(e) => update("beforeLabel", e.target.value)}
                />
              </label>
              <label className="text-field">
                After label
                <input
                  maxLength={100}
                  value={s.afterLabel}
                  onChange={(e) => update("afterLabel", e.target.value)}
                />
              </label>
            </div>
            {slider("fontSize", "Label font size")}
            {color("textColor", "Label text")}
            {color("beforeColor", "Before background")}
            {color("afterColor", "After background")}
          </fieldset>
        </div>
        <div className="setting-group">
          <h3>Canvas</h3>
          {color("background", "Background")}
          <label className="toggle-field">
            <span>Transparent background</span>
            <input
              className="switch"
              type="checkbox"
              checked={s.transparent}
              onChange={(e) => update("transparent", e.target.checked)}
            />
          </label>
          {slider("spacing", "Image spacing")}
          {slider("padding", "Outer padding")}
          <label className="toggle-field">
            <span>Arrow between images</span>
            <input
              className="switch"
              type="checkbox"
              checked={s.arrow}
              onChange={(e) => update("arrow", e.target.checked)}
            />
          </label>
        </div>
      </div>
    </section>
  );
}
