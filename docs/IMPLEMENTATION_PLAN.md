# Implementation plan

Mark a phase complete only after its implementation and relevant verification.

- [x] Phase 1: Write product/design/agent documentation; initialize Vite, strict TypeScript, Tailwind, lint and Vitest; verify baseline.
- [x] Phase 2: Build layout and accessible input areas; file validation, preview, replace, remove, paste, drop and swap; verify.
- [x] Phase 3: Implement independent geometry and Canvas renderer; test unequal dimensions, alignment, spacing, padding, labels and preserved sizes.
- [x] Phase 4: Add validated persistent customization, reset and exact live canvas preview; verify settings and storage failures.
- [x] Phase 5: Add PNG download and ClipboardItem export with feedback and browser fallback; verify filename and export.
- [x] Phase 6: Refine responsive layouts, themes, accessibility, resource cleanup and errors; verify desktop/mobile.
- [x] Phase 7: Complete unit/browser checks, production build, metadata, privacy headers and Cloudflare documentation.

## Verification record

- Lint and strict TypeScript checks pass.
- Vitest: 11 tests pass across geometry, defaults, storage validation and export filename/failure handling.
- Playwright: 5 tests pass; 1 WebKit clipboard test intentionally skipped because automated clipboard permission granting is Chromium-specific.
- Chromium and WebKit verify uploads, synthetic drop/paste, invalid input, removal, swapping, customization, native pixel rendering, transparency, download filenames, persisted settings, dark mode and a 375px mobile viewport without overflow.
- Chromium additionally verifies native image clipboard write/read, denied clipboard feedback and reset to defaults.
- Production build passes; static assets are generated in dist. npm install audit reports no vulnerabilities.
- Mobile full-page screenshots reviewed. Browser test screenshots are reproducible in test-results (ignored).
- Original repository directory was empty and had no Git metadata; no commit, push, deployment or DNS modification performed.

## Release smoke checks and limitations

- Physical mobile devices, OS-level paste gestures and Firefox have not been exercised in this environment. Drop/paste automation uses browser ClipboardEvent/DataTransfer events.
- Clipboard permissions and secure-context support vary by browser; PNG download remains the fallback.
- Compositions are capped at 16 megapixels / 16,384px per side without downscaling; browser memory constraints may fail earlier.
- Source metadata and arbitrary color profiles are not preserved by browser PNG encoding.
- A small debounce prevents repeated rendering while controls change; decode and rendering remain on the main thread.


## Customization update

- [x] Default label size is 26px and canvas background is light gray (#d0d2d0).
- [x] Arrow doubled to 48px long with a thicker stroke and a 72px minimum gap; it uses the label text color for visibility on the default dark background.
- [x] Removed image corner-radius control, preference and clipping; source images have square corners.
- [x] Updated documentation and existing geometry/default tests. Lint, typecheck, 11 unit tests, build and 5 browser tests pass (WebKit clipboard automation remains skipped).
- Existing saved font/background preferences remain respected; Reset to defaults applies the new defaults.

## Reference background update

- [x] Sampled the supplied comparison's outer background: RGB(208, 210, 208), hex #d0d2d0. Applied it as the default canvas background and updated the default assertion and product documentation.
- Existing saved background choices remain respected; Reset to defaults applies the reference color.

## Default spacing update

- [x] Set default image spacing to 200px; updated geometry expectations, browser composition dimensions and product documentation.
- [x] Lint, typecheck, 11 unit tests and production build pass. Browser checks pass (5 passed, WebKit clipboard permission automation skipped).
- Saved spacing preferences remain respected; Reset to defaults applies 200px.

## Reference arrow color update

- [x] Sampled the reference arrow as RGB(55, 65, 81), hex #374151; applied this fixed color independently of label text colors.
- [x] Lint, typecheck, all 11 unit tests and production build pass.

## Label size and gap update

- [x] Default label size is now 30px. Increased the gap below each label from 12px to 24px, keeping screenshots at native resolution.
- [x] Updated geometry/default assertions and documentation. Lint, typecheck, 11 unit tests, production build and 5 browser tests pass; WebKit clipboard automation remains skipped.
- Saved label font sizes remain respected; Reset to defaults applies 30px.

## Two-image Before selection

- [x] Before file picker accepts up to two files and assigns them in file-list order to Before and After. A single file leaves After unchanged. Two-file drops use the same routing.
- [x] Existing per-slot decoding, validation, resource cleanup and stale-load protection remain active. Excess files are rejected with feedback.
- [x] Updated input hint and documentation. Browser regression covers paired selection, replacement of both images, single-image behavior, After remaining single-select and rejecting excess files in Chromium and WebKit.
- [x] Lint, typecheck, 11 unit tests, build and 7 browser tests pass; one WebKit clipboard automation test remains skipped.

## Arrow enabled by default

- [x] Enabled the arrow in default settings and updated the default assertion and product documentation.
- [x] Lint, typecheck, all 11 unit tests and production build pass.
- Saved arrow preferences remain respected; Reset to defaults enables the arrow.
