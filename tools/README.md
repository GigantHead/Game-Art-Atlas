# Visual Lint Tools & Critic Rubrics

Zero-dependency Node.js (ESM) static linters and blind A/B art-director review sheets. Use them together: the CLI linters catch mechanical rendering regressions in seconds, and the rubrics evaluate composition, value separation, and craft on real screenshots.

## 1. Stylized NPR 3D Linter (`npr_visual_lint.mjs`)

Scans Three.js / WebGL codebases (`.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.glsl`, `.frag`, `.vert`) for common stylized 3D regressions.

```bash
node tools/npr_visual_lint.mjs path/to/game
node tools/npr_visual_lint.mjs path/to/game --json
node tools/npr_visual_lint.mjs path/to/game --force-stylized
```

| Rule | Severity | What It Catches |
| --- | --- | --- |
| `NPR-01` | error | Toon `gradientMap` missing `NearestFilter` or keeping `generateMipmaps = true`. |
| `NPR-02` | error | Leftover `MeshStandardMaterial` / `MeshPhysicalMaterial` inside a stylized scene. |
| `NPR-03` | error | Neutral dark-gray or black ambient / hemisphere ground colors. |
| `NPR-04` | error | Inverted-hull outline extrusion with no distance scaling or clamp. |
| `NPR-05` | warning | `ACESFilmicToneMapping` crushing saturated stylized colors. |
| `NPR-06` | error | `requestAnimationFrame` delta loops with no `Math.min` or clamp. |

**Inline suppression:** add `npr-lint-ok: <reason>` on the flagged line or the line above it (for example, `// npr-lint-ok: intentional metallic prop`).

**Exit codes:** `0` pass, `1` findings detected, `2` bad arguments or unreadable path.

**Companion docs:** [`tools/npr-critic-rubric.md`](npr-critic-rubric.md) and [`styles/stylized-npr-3d.md`](../styles/stylized-npr-3d.md).

---

## 2. Handcrafted 2D Canvas Linter (`canvas2d_visual_lint.mjs`)

Scans HTML5 2D Canvas projects (`.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.css`, `.html`) for classic prototype/AI-slop visual defects.

```bash
node tools/canvas2d_visual_lint.mjs path/to/game
node tools/canvas2d_visual_lint.mjs path/to/game --json
node tools/canvas2d_visual_lint.mjs path/to/game --strict
```

| Rule | Severity | What It Catches |
| --- | --- | --- |
| `C2D-01` | error | DPR clamped below `2.0x` (blurry canvas on Retina/HiDPI displays). |
| `C2D-02` | error | Heavy `ctx.shadowBlur` (>= 14) used for cheap neon glow instead of pre-baked or quarter-res offscreen bloom. |
| `C2D-03` | error | Uncontained neon hexes (`#00ffff`, `#00ff00`, `#ff00ff`, etc.) leaking outside a bounded palette. |
| `C2D-04` | error | Default system font fallbacks (`Georgia`, `Times New Roman`, bare `Arial` / `serif` / `sans-serif`) in canvas or display tokens. |
| `C2D-05` | warning | Uncached `createLinearGradient`, `createRadialGradient`, or `createPattern` calls inside a `for` / `while` loop. |
| `C2D-06` | warning | Unclamped `devicePixelRatio` backing-store resizes, or 2D Canvas projects that never set `ctx.imageSmoothingEnabled` intentionally. |

**Inline suppression:** add `c2d-lint-ok: <RULE>` on the flagged line or the line immediately above it (for example, `// c2d-lint-ok: C2D-02 static title plaque`).

**Exit codes:** `0` pass (no errors, or no errors/warnings under `--strict`), `1` findings detected, `2` bad arguments or unreadable path.

**Companion docs:** [`tools/canvas2d-critic-rubric.md`](canvas2d-critic-rubric.md) and [`styles/handcrafted-2d-canvas.md`](../styles/handcrafted-2d-canvas.md).
