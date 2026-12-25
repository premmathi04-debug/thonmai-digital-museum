# Project memory

## Product intent & audience

- THONMAI: immersive, cinematic digital museum for ancient Tamil heritage.
- Core content: five dynasties (Chera, Chola, Pandya, Pallava, Nayak), artifact gallery (67 exhibits), interactive timeline, bilingual EN/TA with full translation parity.
- 11 pages: Home, About, Museum Directory, Dynasty Explorer, 5 dynasty exhibitions, Artifact Gallery, Timeline.
- Audience: general public interested in Tamil history; English and Tamil readers equally.

## Brand personality & voice

- Cinematic, reverent, museum-grade; educational but atmospheric.
- Honest with history: uncertain dates labeled "approx."
- Image credits shown per artifact detail panel (Pexels licensing).

## Visual design & UX direction

- Home: temple-entrance doorway-opening reveal, floating dust particles, mouse-follow light.
- Museum Directory: 3D corridor navigable via WASD/arrows, drag, or tap; accessible flat link list fallback.
- Dynasty Explorer: rotating 2.5D carousel; per-dynasty backgrounds.
- Artifact Gallery: 67 exhibits, 7 categories, curved 3D archive wall; detail panels with name, Tamil name, period, material, origin, significance.
- Timeline: animated drawn line, era filters, six period cards (prehistory → Nayaks).
- Authentic imagery: Brihadisvara, Shore Temple, Meenakshi, Thirumalai Nayakkar Palace.
- Accessibility: keyboard navigation plus non-3D alternatives for interactive sections.

## Decisions, constraints & rationale

- Fully offline deliverable: all images (118 photos) and Tamil/display fonts downloaded into local `images/` and `fonts/` folders; Google Fonts/Pexels hotlinking removed. Site works opened directly via `index.html` with no server or internet.
- Folder structure flattened (`styles/`, `scripts/` at top level next to `index.html`); all relative paths rewritten and verified (267 refs resolved, 182 rechecked in extracted copy).
- Final deliverable packaged as `thonmai-museum.zip` (~25 MB); social-preview meta tags removed for full self-containment.
- i18n: 102 matching keys per language; parity checked as a build gate.
- QA gates used: link/asset resolution, image reachability, production build pass.
- Cannot visually click through in this environment; verification is path-level simulation only — flagged honestly to user.

## Open questions & assumptions

- Resolved: images now stored locally instead of hotlinked (user accepted offline ZIP approach).
- If anything looks broken when the user opens the extracted ZIP in Chrome, await their report and fix.
- Five dynasties vs six timeline periods (prehistory included) — confirm count consistency in copy if relevant.