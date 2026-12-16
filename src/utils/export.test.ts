import { expect, it } from "vitest";
import { canvasToBlob, exportFilename } from "./export";
it("generates local timestamps with leading zeros", () => {
  expect(exportFilename(new Date(2026, 0, 2, 3, 4, 5))).toBe(
    "before-after-20260102-030405.png",
  );
});
it("reports a null export blob", async () => {
  await expect(
    canvasToBlob({
      toBlob: (cb: BlobCallback) => cb(null),
    } as HTMLCanvasElement),
  ).rejects.toThrow("export failed");
});
