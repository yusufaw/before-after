# BeforeAfter product requirements

BeforeAfter is a private, static image comparison utility at beforeafter.yusufaw.me. Tagline: **Paste. Compare. Copy.** Audience: developers, designers and QA sharing visual changes.

## Scope

Two independent PNG/JPEG/WebP inputs support file selection, drag/drop, clipboard paste, previews, replacement, removal, dimensions and swapping. Paste targets the selected input, otherwise the first empty input. Uploaded images are ephemeral.

Horizontal and vertical compositions preserve native pixel dimensions and aspect ratios, center unequal images on the cross-axis, and include optional labels, custom text and colors, background transparency, spacing, padding and an optional arrow. Default spacing is 200px, padding 24px, label font size 30px, arrow on, horizontal layout, light gray canvas (#d0d2d0), white text, a 24px gap below labels, dark gray Before and green After labels.

A live canvas preview must match lossless PNG download and image clipboard export. Export uses original composition resolution, with filename before-after-YYYYMMDD-HHmmss.png. Settings persist locally. Reset restores composition defaults. Website theme is light, dark or system and independent of the canvas.

## User flows

1. Open the tool, choose or paste Before and After, optionally swap them.
2. Adjust layout and appearance while observing exact preview and output dimensions.
3. Download PNG or copy image; receive accessible success/error feedback.
4. Replace/remove inputs or reset settings. Reload restores settings but no images.

## Acceptance criteria

- All processing is local; no uploads, tracking, account, backend, watermark or external image service.
- No cropping, stretching or automatic downsampling; labels occupy separate space above each source.
- Controls work with keyboard and on mobile without horizontal overflow.
- Invalid files, decode failures, canvas limits, clipboard restrictions and storage failures have graceful feedback.
- Export stays disabled until a current composition exists.
- Unit tests, lint, strict type checks and production build pass; browser flows are verified.
- Static Cloudflare Pages deployment is documented, with no deployment performed.

## Out of scope

History, image persistence, accounts, server processing, interactive comparison sliders, lossy export and automatic source resizing.

The Before picker accepts up to two images: the first fills Before, the second fills After (replacing existing images). A single selection changes only Before. Dropping two files onto Before follows the same order. More than two files are rejected with feedback; After accepts one file. Each image is decoded and validated independently.
