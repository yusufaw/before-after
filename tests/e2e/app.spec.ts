import { test, expect, type Page } from "@playwright/test";
async function image(page: Page, color: string, width = 300, height = 200) {
  return page.evaluate(
    async ({ color, width, height }) => {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, width, height);
      const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!)));
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    },
    { color, width, height },
  );
}
test("upload, swap, settings, exact PNG export, themes and mobile layout", async ({
  page,
}) => {
  await page.goto("/");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await expect(
    page.getByRole("button", { name: "Download PNG" }),
  ).toBeDisabled();
  const red = await image(page, "#ff0000"),
    blue = await image(page, "#0000ff", 100, 400);
  await page.getByLabel("Choose Before image").setInputFiles({
    name: "before.png",
    mimeType: "image/png",
    buffer: Buffer.from(red),
  });
  await page.getByLabel("Choose After image").setInputFiles({
    name: "after.png",
    mimeType: "image/png",
    buffer: Buffer.from(blue),
  });
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByLabel("Show labels", { exact: true }).uncheck();
  await expect
    .poll(() =>
      page.locator("canvas").evaluate((c) => (c as HTMLCanvasElement).height),
    )
    .toBe(448);
  expect(
    await page
      .locator("canvas")
      .evaluate((c) =>
        Array.from(
          (c as HTMLCanvasElement).getContext("2d")!.getImageData(30, 130, 1, 1)
            .data,
        ),
      ),
  ).toEqual([255, 0, 0, 255]);
  await page
    .getByRole("button", { name: "Swap Before and After images" })
    .click();
  await expect(page.getByAltText("Before: after.png")).toBeVisible();
  await page.getByRole("button", { name: "Vertical", exact: true }).click();
  await expect
    .poll(() =>
      page.locator("canvas").evaluate((c) => (c as HTMLCanvasElement).height),
    )
    .toBe(848);
  await page.getByLabel("Transparent background", { exact: true }).check();
  await expect
    .poll(() =>
      page
        .locator("canvas")
        .evaluate(
          (c) =>
            (c as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, 1, 1)
              .data[3],
        ),
    )
    .toBe(0);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG" }).click();
  expect((await download).suggestedFilename()).toMatch(
    /^before-after-\d{8}-\d{6}\.png$/,
  );
  await page.getByRole("button", { name: "Dark theme", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.screenshot({
    path: `test-results/mobile-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Vertical", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("drop, paste, replacement, removal and invalid input", async ({
  page,
}) => {
  await page.goto("/");
  const bytes = await image(page, "#00ff00");
  await page
    .locator(".input-card")
    .first()
    .evaluate((node, bytes) => {
      const dt = new DataTransfer();
      dt.items.add(
        new File([new Uint8Array(bytes)], "drop.png", { type: "image/png" }),
      );
      node.dispatchEvent(
        new DragEvent("drop", { bubbles: true, dataTransfer: dt }),
      );
    }, bytes);
  await expect(page.getByAltText("Before: drop.png")).toBeVisible();
  await page.getByRole("heading", { name: "After", exact: true }).click();
  await page.evaluate((bytes) => {
    const dt = new DataTransfer();
    dt.items.add(
      new File([new Uint8Array(bytes)], "paste.png", { type: "image/png" }),
    );
    document.dispatchEvent(
      new ClipboardEvent("paste", { bubbles: true, clipboardData: dt }),
    );
  }, bytes);
  await expect(page.getByAltText("After: paste.png")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByLabel("Choose Before image").setInputFiles({
    name: "bad.png",
    mimeType: "image/png",
    buffer: Buffer.from("corrupt"),
  });
  await expect(page.getByRole("alert")).toContainText("not a valid");
  await page
    .getByRole("button", { name: "Remove Before", exact: true })
    .click();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Download PNG" }),
  ).toBeDisabled();
});
test("clipboard success, denied permission and reset", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Clipboard permissions automation is Chromium-specific",
  );
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const bytes = await image(page, "#112233");
  for (const slot of ["Before", "After"])
    await page.getByLabel(`Choose ${slot} image`).setInputFiles({
      name: "image.png",
      mimeType: "image/png",
      buffer: Buffer.from(bytes),
    });
  await expect(
    page.getByRole("button", { name: "Copy Image", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Copy Image", exact: true }).click();
  await expect(page.locator(".export-feedback")).toContainText("Image copied");
  expect(
    await page.evaluate(
      async () => (await navigator.clipboard.read())[0].types,
    ),
  ).toContain("image/png");
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "write", {
      configurable: true,
      value: () =>
        Promise.reject(new DOMException("Denied", "NotAllowedError")),
    });
  });
  await page.getByRole("button", { name: "Copy Image", exact: true }).click();
  await expect(page.locator(".export-feedback")).toContainText(
    "Allow clipboard access",
  );
  await page.getByLabel("Before label", { exact: true }).fill("Old screen");
  await page.getByRole("button", { name: "Reset to defaults" }).click();
  await expect(page.getByLabel("Before label", { exact: true })).toHaveValue(
    "Before",
  );
});

test("Before accepts two images in order and preserves After on a single selection", async ({
  page,
}) => {
  await page.goto("/");
  const bytes = await image(page, "#ff0000");
  const file = (name: string) => ({
    name,
    mimeType: "image/png",
    buffer: Buffer.from(bytes),
  });
  const before = page.getByLabel("Choose Before image");
  await expect(before).toHaveAttribute("multiple", "");
  await expect(page.getByLabel("Choose After image")).not.toHaveAttribute(
    "multiple",
  );
  await before.setInputFiles([file("first.png"), file("second.png")]);
  await expect(page.getByAltText("Before: first.png")).toBeVisible();
  await expect(page.getByAltText("After: second.png")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  await before.setInputFiles(file("replacement.png"));
  await expect(page.getByAltText("Before: replacement.png")).toBeVisible();
  await expect(page.getByAltText("After: second.png")).toBeVisible();
  await before.setInputFiles([file("new-first.png"), file("new-second.png")]);
  await expect(page.getByAltText("Before: new-first.png")).toBeVisible();
  await expect(page.getByAltText("After: new-second.png")).toBeVisible();
  await before.setInputFiles([
    file("one.png"),
    file("two.png"),
    file("three.png"),
  ]);
  await expect(page.getByRole("alert")).toContainText("up to two images");
  await expect(page.getByAltText("Before: new-first.png")).toBeVisible();
  await expect(page.getByAltText("After: new-second.png")).toBeVisible();
});
