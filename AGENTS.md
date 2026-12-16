# BeforeAfter development guidelines

- Keep all image data and processing in the browser. No upload, analytics, backend, AI services, watermark, or remote fonts.
- Use React, strict TypeScript, Vite, Tailwind, Lucide, native Canvas and Clipboard APIs. Use npm and preserve the lockfile.
- Keep composition geometry and rendering outside React. Preserve source pixel dimensions; never silently scale, crop, or stretch.
- Own and release object URLs and stale image resources. Cancel obsolete asynchronous work.
- Persist validated settings and theme only; never persist images.
- Use semantic, keyboard-accessible controls, visible focus, and independent website/export themes.
- Run npm run lint, npm run typecheck, npm test, and npm run build for completed changes. Browser checks cover input, composition, export, responsive layouts and theme.
- Update docs/IMPLEMENTATION_PLAN.md only after implementation and verification. Record browser limits honestly.
- Do not commit, push, deploy or change infrastructure unless explicitly requested.
