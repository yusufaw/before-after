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

## Expanded live preview and zoom

- [x] Added Expand to open a full-window native modal viewer with Fit, 100% actual size, zoom in/out (up to 400%) and a zoom percentage indicator.
- [x] Zoom changes display dimensions only and reuses the existing canvas; composition dimensions, pixel data and PNG export remain unchanged. Fit responds to viewport resizing.
- [x] Added scrollable detail viewing, explicit arrow-key scrolling across browsers, Escape/close controls, modal focus containment, focus return and background scroll locking. Viewer supports website themes and mobile layouts; zoom is not persisted.
- [x] Lint, strict typecheck, all 11 unit tests and production build pass. Chromium/WebKit browser suite passes sequentially (9 passed, existing WebKit clipboard permission test skipped), covering inputs, composition, export, zoom, scrolling, closing, focus return, mobile fitting and themes. Parallel browser runs encountered environment timeouts; final verification used one worker with a 60-second test timeout.
- [x] Mobile expanded-preview screenshot reviewed. Physical devices, touch gestures and Firefox remain unverified; the viewer uses zoom buttons and native scrolling.

## Preview pinch gestures

- [x] Added two-finger pinch zoom in the expanded viewer, anchored to the point between the fingers, with zoom limits and gesture cancellation/cleanup. Single-finger native scrolling remains available; only the viewer intercepts pinch gestures.
- [x] Added trackpad pinch handling for browsers that deliver Ctrl+wheel events. Updated the viewer hint. Gestures affect display size only.
- [x] Lint, typecheck, 11 unit tests and production build pass. Sequential Chromium/WebKit browser checks: 11 passed, existing WebKit clipboard test skipped. New coverage verifies anchored zoom, upper/lower limits, cancellation, single-touch event handling, Fit reset and zoom-wheel events.
- Chromium additionally verifies browser-dispatched multi-touch input and confirms the page itself does not zoom. WebKit gesture checks use synthetic touch events. Physical touchscreens, native Safari trackpad gesture events and Firefox have not been exercised; native scrolling after touch gestures still needs physical-device validation.

## Full-width preview workspace

- [x] Moved Customize below the preview/export area and changed the workspace to a single column, giving Live preview the full content width. Removed the preview's sidebar sticky positioning.
- [x] Organized Customize into Layout, Labels and Canvas columns on desktop, stacking the groups at 800px and below with section dividers.
- [x] Lint, typecheck, all 11 unit tests and production build pass. Chromium/WebKit browser checks: 11 passed, existing WebKit clipboard test skipped. Layout assertions confirm the preview is full width and Customize appears below it; existing input, composition, export, theme, mobile, expanded viewer and gesture checks pass.
- [x] Desktop light-theme and mobile dark-theme screenshots reviewed. Physical-device and Firefox limitations remain unchanged.
