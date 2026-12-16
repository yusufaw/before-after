# Technical design

## Architecture and state

Vite serves a React/strict TypeScript static application, styled with Tailwind plus local CSS. React hooks own image input, validated preferences, theme, rendering and clipboard state. Components present accessible inputs, settings, preview and exports. No global state library is needed. Only customization preferences and website theme enter LocalStorage.

## Image pipeline

Validate file MIME and signature, decode using a local object URL and HTMLImageElement, and retain native dimensions. Input ownership revokes URLs on replacement, removal and unmount; request generations discard stale decodes. Geometry is a pure function returning canvas, image, label and arrow positions. Each image gets a common label band above it with a 24px gap below the label; source rectangles keep exact native sizes. Horizontal layouts center source images vertically, vertical layouts center horizontally. Label text can expand the containing panel width to avoid clipping. A single canvas renders background, labels, source pixels and arrow. The arrow uses the fixed reference dark gray (#374151), independently of label text colors. React mounts that actual canvas as the preview. PNG export calls toBlob; no Base64 conversions.

## Resource and failure handling

Debounce composition changes and discard stale work. Use a conservative 16,384px side / 16 megapixel canvas budget to avoid mobile allocation failures, plus allocation/readback checks. Reject oversized compositions with an actionable error, never shrink them. Release superseded canvases. Catch decode, draw, allocation, storage, export and clipboard failures. Async export uses a PNG Promise inside ClipboardItem to preserve user activation where supported.

## Preferences and compatibility

Validate each stored field and numeric bounds; ignore unknown or malformed values. Handle unavailable storage without breaking editing. System theme observes prefers-color-scheme. Modern Chromium, Firefox and Safari support input and canvas/download; image clipboard writing requires a secure context and browser permission and may be unavailable. File picking and downloading remain fallbacks. Native paste events work independently of clipboard read permissions. HTML image decoding follows browser orientation and color handling; PNG export cannot retain source EXIF or arbitrary color metadata.

## Verification and deployment

Vitest tests pure geometry, defaults, storage validation and filenames. Playwright browser automation checks real file/drop/paste input, pixels, controls, download, clipboard, themes and responsive viewports. Cloudflare Pages builds with npm run build into dist on Node 22.12+ or 24. Security headers restrict network connections and external resources.
