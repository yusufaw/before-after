import { useCallback, useEffect, useRef, useState } from "react";
import type { InputImage, Slot } from "../types/comparison";
import { decodeImage, releaseImage } from "../utils/image";
export function useImageInput() {
  const owned = useRef<Record<Slot, InputImage | null>>({
    before: null,
    after: null,
  });
  const generations = useRef({ before: 0, after: 0 });
  const [images, setImages] = useState<Record<Slot, InputImage | null>>({
    before: null,
    after: null,
  });
  const [busy, setBusy] = useState({ before: false, after: false });
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Slot | null>(null);
  const load = useCallback(async (slot: Slot, file: File) => {
    const generation = ++generations.current[slot];
    setBusy((b) => ({ ...b, [slot]: true }));
    setError("");
    try {
      const image = await decodeImage(file);
      if (generation !== generations.current[slot]) {
        releaseImage(image);
        return;
      }
      releaseImage(owned.current[slot]);
      owned.current[slot] = image;
      setImages({ ...owned.current });
    } catch (e) {
      if (generation === generations.current[slot])
        setError(e instanceof Error ? e.message : "Could not open this image.");
    } finally {
      if (generation === generations.current[slot])
        setBusy((b) => ({ ...b, [slot]: false }));
    }
  }, []);
  const remove = (slot: Slot) => {
    ++generations.current[slot];
    releaseImage(owned.current[slot]);
    owned.current[slot] = null;
    setImages({ ...owned.current });
    setBusy((b) => ({ ...b, [slot]: false }));
  };
  const swap = () => {
    if (busy.before || busy.after) return;
    owned.current = {
      before: owned.current.after,
      after: owned.current.before,
    };
    setImages({ ...owned.current });
  };
  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea"))
      )
        return;
      const file = Array.from(event.clipboardData?.items ?? [])
        .find((item) => item.kind === "file" && item.type.startsWith("image/"))
        ?.getAsFile();
      if (!file) return;
      event.preventDefault();
      const slot =
        selected ??
        (!owned.current.before
          ? "before"
          : !owned.current.after
            ? "after"
            : null);
      if (slot) void load(slot, file);
      else
        setError("Select Before or After to choose where to paste your image.");
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
  }, [load, selected]);
  useEffect(
    () => () => {
      ++generations.current.before;
      ++generations.current.after;
      releaseImage(owned.current.before);
      releaseImage(owned.current.after);
    },
    [],
  );
  return { images, busy, selected, setSelected, load, remove, swap, error };
}
