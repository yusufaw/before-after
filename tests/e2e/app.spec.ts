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
  const previewBox = (await page.locator(".preview-panel").boundingBox())!;
  const settingsBox = (await page
    .getByRole("region", { name: "Customize", exact: true })
    .boundingBox())!;
  expect(settingsBox.y).toBeGreaterThan(previewBox.y + previewBox.height);
  expect(settingsBox.width).toBeCloseTo(previewBox.width, 0);
  expect(previewBox.width).toBeGreaterThan(1000);
  await page.screenshot({
    path: `test-results/workspace-desktop-${test.info().project.name}.png`,
    fullPage: true,
  });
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

test("expanded preview fits, zooms and scrolls without changing exported pixels", async ({
  page,
}) => {
  await page.goto("/");
  const expand = page.getByRole("button", { name: "Expand", exact: true });
  await expect(expand).toBeDisabled();
  const bytes = await image(page, "#ff0000", 1400, 1000);
  await page.getByLabel("Choose Before image").setInputFiles(
    ["before.png", "after.png"].map((name) => ({
      name,
      mimeType: "image/png",
      buffer: Buffer.from(bytes),
    })),
  );
  await expect(expand).toBeEnabled();
  const original = await page.locator("canvas").evaluate((node) => {
    const c = node as HTMLCanvasElement;
    return {
      width: c.width,
      height: c.height,
      pixel: Array.from(c.getContext("2d")!.getImageData(30, 150, 1, 1).data),
    };
  });
  await expand.click();
  const dialog = page.getByRole("dialog", { name: "Live preview" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("canvas")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Fit", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const fits = () =>
    page
      .getByRole("region", { name: "Scrollable comparison preview" })
      .evaluate(
        (node) =>
          node.scrollWidth <= node.clientWidth &&
          node.scrollHeight <= node.clientHeight,
      );
  await expect.poll(fits).toBe(true);
  await page.getByRole("button", { name: "Actual size (100%)" }).click();
  await expect(page.getByLabel("Zoom level")).toHaveText("100%");
  expect(
    await dialog
      .locator("canvas")
      .evaluate((c) => c.getBoundingClientRect().width),
  ).toBe(original.width);
  await expect.poll(fits).toBe(false);
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(page.getByLabel("Zoom level")).toHaveText("125%");
  await page.getByRole("button", { name: "Zoom out", exact: true }).click();
  await expect(page.getByLabel("Zoom level")).toHaveText("100%");
  const region = page.getByRole("region", {
    name: "Scrollable comparison preview",
  });
  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => region.evaluate((node) => node.scrollLeft))
    .toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(expand).toBeFocused();
  await expect(page.locator(".canvas-host canvas")).toBeVisible();
  expect(
    await page.locator("canvas").evaluate((node) => {
      const c = node as HTMLCanvasElement;
      return {
        width: c.width,
        height: c.height,
        pixel: Array.from(c.getContext("2d")!.getImageData(30, 150, 1, 1).data),
      };
    }),
  ).toEqual(original);
  await page.getByRole("button", { name: "Dark theme", exact: true }).click();
  await page.setViewportSize({ width: 375, height: 812 });
  await expand.click();
  await expect(dialog).toBeVisible();
  await expect.poll(fits).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.screenshot({
    path: `test-results/expanded-mobile-${test.info().project.name}.png`,
  });
  await page.getByRole("button", { name: "Close expanded preview" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator(".canvas-host canvas")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
});

test("preview pinch gestures preserve their anchor, clamp zoom and cancel cleanly", async ({
  page,
  context,
  browserName,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const bytes = await image(page, "#123456", 1400, 1000);
  await page.getByLabel("Choose Before image").setInputFiles(
    ["before.png", "after.png"].map((name) => ({
      name,
      mimeType: "image/png",
      buffer: Buffer.from(bytes),
    })),
  );
  await page.getByRole("button", { name: "Expand", exact: true }).click();
  await page.getByRole("button", { name: "Actual size (100%)" }).click();
  const region = page.getByRole("region", {
    name: "Scrollable comparison preview",
  });
  const box = (await region.boundingBox())!;
  const x = 180,
    y = box.y + 200;
  const anchor = () =>
    page.locator("canvas").evaluate(
      (node, { x, y }) => {
        const rect = node.getBoundingClientRect();
        return {
          x: (x - rect.left) / rect.width,
          y: (y - rect.top) / rect.height,
        };
      },
      { x, y },
    );
  const originalAnchor = await anchor();
  const touch = async (type: string, span: number, count = 2) =>
    region.evaluate(
      (node, { type, span, count, x, y }) => {
        const event = new Event(type, { bubbles: true, cancelable: true });
        Object.defineProperty(event, "touches", {
          value: Array.from({ length: count }, (_, index) => ({
            identifier: index,
            clientX: x + (index ? span / 2 : -span / 2),
            clientY: y,
          })),
        });
        node.dispatchEvent(event);
        return event.defaultPrevented;
      },
      { type, span, count, x, y },
    );
  expect(await touch("touchstart", 80)).toBe(true);
  expect(await touch("touchmove", 160)).toBe(true);
  await expect(page.getByLabel("Zoom level")).toHaveText("200%");
  const after = await anchor();
  expect(after.x).toBeCloseTo(originalAnchor.x, 3);
  expect(after.y).toBeCloseTo(originalAnchor.y, 3);
  await touch("touchmove", 800);
  await expect(page.getByLabel("Zoom level")).toHaveText("400%");
  await touch("touchmove", 1);
  await expect(page.getByLabel("Zoom level")).toHaveText("10%");
  await touch("touchcancel", 0, 0);
  expect(await touch("touchmove", 160)).toBe(false);
  await expect(page.getByLabel("Zoom level")).toHaveText("10%");
  expect(await touch("touchstart", 80, 1)).toBe(false);
  expect(await touch("touchmove", 160, 1)).toBe(false);
  await page.getByRole("button", { name: "Actual size (100%)" }).click();
  if (browserName === "chromium") {
    const session = await context.newCDPSession(page);
    const points = (span: number) =>
      [0, 1].map((id) => ({ id, x: x + (id ? span / 2 : -span / 2), y }));
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: points(80),
    });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: points(120),
    });
    await expect(page.getByLabel("Zoom level")).toHaveText("150%");
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await session.detach();
    expect(await page.evaluate(() => window.visualViewport!.scale)).toBe(1);
  }
  await page.getByRole("button", { name: "Actual size (100%)" }).click();
  await region.evaluate(
    (node, { x, y }) => {
      node.dispatchEvent(
        new WheelEvent("wheel", {
          ctrlKey: true,
          deltaY: -Math.log(2) * 100,
          clientX: x,
          clientY: y,
          cancelable: true,
          bubbles: true,
        }),
      );
    },
    { x, y },
  );
  await expect(page.getByLabel("Zoom level")).toHaveText("200%");
  await page.getByRole("button", { name: "Fit", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Fit", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Close expanded preview" }).click();
  await expect(page.locator(".canvas-host canvas")).toBeVisible();
});
