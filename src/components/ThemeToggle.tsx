import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import type { Theme } from "../types/comparison";
import { readTheme, saveLocal, THEME_KEY } from "../utils/storage";
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
    };
    apply();
    saveLocal(THEME_KEY, theme);
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
  return (
    <div className="theme-toggle" role="group" aria-label="Website theme">
      {(
        [
          { value: "light", Icon: Sun },
          { value: "dark", Icon: Moon },
          { value: "system", Icon: Monitor },
        ] as const
      ).map(({ value, Icon }) => (
        <button
          key={value}
          aria-label={`${value[0].toUpperCase() + value.slice(1)} theme`}
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          title={`${value} theme`}
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  );
}
