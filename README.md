# BeforeAfter

**Paste. Compare. Copy.** A private, client-side screenshot comparison tool for beforeafter.yusufaw.me.

## Run locally

Use Node 24 (or 22.12+) and npm:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Select or drop PNG, JPEG or WebP files into Before and After, or select an area and paste. With no selection, paste fills the first empty area. Adjust settings and download or copy the resulting PNG.

## Features and privacy

- File picking, drop, paste, replacement, removal, dimensions and swap.
- Horizontal/vertical native-resolution composition, independently configurable labels and colors, transparent or solid background, padding, spacing and arrow.
- Exact generated canvas preview, lossless PNG download and image clipboard export.
- Responsive UI, keyboard controls, light/dark/system themes and validated local settings.
- Images remain in memory on your device. No uploads, accounts, analytics, remote fonts, watermark or backend. Settings and theme alone enter LocalStorage.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
npm run preview
```

Vitest covers geometry, native dimensions, labels, padding/spacing, limits, defaults, preference validation and filenames. Playwright covers real canvas rendering, input, swap, settings, download, theme and mobile overflow in Chromium and WebKit. Synthetic paste/drop tests exercise event handling; OS clipboard gestures and mobile devices should also be smoke-tested before release.

## Browser and memory limits

Modern desktop/mobile browsers support file input and PNG downloads. Clipboard image writing requires HTTPS (or localhost), permission and ClipboardItem support; download remains available otherwise. Paste uses native paste events and needs no clipboard read permission. Copy denial produces a recoverable message.

Compositions above 16 megapixels or 16,384px on either side are rejected with an explicit message. This conservative budget protects mobile memory and never silently reduces resolution. Actual browser memory limits may be lower. Images are decoded at native size; labels occupy separate bands. An arrow reserves at least 72px of spacing. Centering rounds to whole pixels to avoid resampling source pixels. Canvas export follows browser color/orientation handling and does not preserve original EXIF or arbitrary color profiles. Large image decode and drawing still occur on the main thread; no worker dependency is included.

## Cloudflare Pages deployment

No deployment or DNS change is performed by this project setup.

1. Publish the repository when ready, then create a **Pages** project under Cloudflare **Workers & Pages**, connecting that repository.
2. Use build command `npm run build`, output directory `dist`, root directory the repository root, and Node 24 (`NODE_VERSION=24` if needed). npm installs from package-lock.json.
3. Deploy and check the assigned `*.pages.dev` address, including uploads, download and copying over HTTPS. The included `public/_headers` limits resource/network access; it is copied into dist.
4. Under the Pages project's **Custom domains**, add `beforeafter.yusufaw.me` first. Follow Cloudflare's DNS instructions; the subdomain CNAME points to the project's assigned `*.pages.dev` hostname. If the zone is managed by Cloudflare, review the record it proposes; otherwise add the instructed CNAME at your DNS provider.
5. Wait for domain validation and TLS activation, then verify the production domain. Do not add Web Analytics or other tracking integrations.

See Cloudflare's [Git integration guide](https://developers.cloudflare.com/pages/get-started/git-integration/) and [custom domain instructions](https://developers.cloudflare.com/pages/configuration/custom-domains/). Associate the domain with Pages before adding a CNAME to avoid routing errors.

## Structure

`src/utils/canvas.ts` owns independent geometry and rendering. Hooks manage input ownership, composition, preferences and export feedback. Components render accessible controls. Product requirements, technical decisions and progress are in [docs/PRD.md](docs/PRD.md), [docs/TECHNICAL_DESIGN.md](docs/TECHNICAL_DESIGN.md) and [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).

The Before picker accepts up to two images: the first fills Before, the second fills After (replacing existing images). A single selection changes only Before. Dropping two files onto Before follows the same order. More than two files are rejected with feedback; After accepts one file. Each image is decoded and validated independently.
