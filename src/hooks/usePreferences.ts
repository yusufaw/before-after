import { useEffect, useState } from "react";
import { DEFAULTS } from "../constants/defaults";
import { readPreferences, saveLocal, SETTINGS_KEY } from "../utils/storage";
export function usePreferences() {
  const [settings, setSettings] = useState(readPreferences);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(
      () => setStorageError(!saveLocal(SETTINGS_KEY, JSON.stringify(settings))),
      0,
    );
    return () => window.clearTimeout(timer);
  }, [settings]);
  return {
    settings,
    setSettings,
    storageError,
    reset: () => setSettings({ ...DEFAULTS }),
  };
}
