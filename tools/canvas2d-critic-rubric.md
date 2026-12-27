# 2D Canvas Visual Critic Rubric (5-Second Art Director Check)

Human and automated visual rubric for handcrafted 2D HTML5 Canvas games. Pair this with `tools/canvas2d_visual_lint.mjs` and [styles/handcrafted-2d-canvas.md](../styles/handcrafted-2d-canvas.md).

---

## How to Run a Blind Before/After Check

1. Capture **two matched frames** at the same wave, score state, and viewport size (desktop 1440px at 2x DPR, plus one mobile width if supported):
   - **Frame A:** active mid-combo gameplay (ball in motion, bricks cracking, particles active).
   - **Frame B:** title, workbench, or guardian encounter frame (HUD and typography visible).
2. Generate a **Grayscale Squint copy** of Frame A (100% desaturated, 3px Gaussian blur).
3. Hide which build is "before" and which is "after" if reviewing with a second person or fresh critic pass.
4. Score all six pillars below on **Pass / Needs Polish / Fail**. Any **Fail** blocks shipping the visual pass.

---

## Six Craft Pillars

| # | Pillar | Pass (Studio Grade) | Needs Polish | Fail (AI Slop / Blocker) |
| --- | --- | --- | --- | --- |
| 1 | **3-Band Value Separation (Grayscale Squint Test)** | In blurred grayscale, the arena mat sits quiet (15 to 26%), bricks read as a distinct mid-band (42 to 64%), and the ball, ribbon, and danger telegraphs pop in under 100ms (88 to 100%). | Ball is readable, but busy backdrop patches or bright brick highlights compete in 1 or 2 zones. | Backdrop noise or flat values hide the ball, paddle, or weakest brick in grayscale. |
| 2 | **Art Bible Cohesion (Zero Style Drift)** | Background, frame, tiles, paddle, orb, bosses, and HUD share one upper-left light angle, one material language, and one bounded color script. | One secondary element (such as a boss portrait or modal button) feels slightly off-style. | Multiple unrelated AI styles collide (for example glossy 3D stickers over matte ink wash and neon arcade lines). |
| 3 | **Sprite Readability at Play Size** | Every 60x22px tile reads as one bold motif with clean beveled edges and unmistakable non-color crack/armor cues. | Most tiles read cleanly, but 1 or 2 special types crowd iconography on top of texture. | Shrunk illustration noise turns tiles into unreadable pixel mud at normal viewing distance. |
| 4 | **Lighting, Bloom, and Palette Discipline** | Warm, controlled offscreen kiln bloom enhances focal action; zero neon cyan/magenta leaks; zero muddy `ctx.shadowBlur` halos. | Bloom is slightly too bright or wide during heavy combos, softening nearby brick edges. | Harsh `#55ffef` / `#00ffff` neon outlines or heavy per-frame `shadowBlur` halos dominate the frame. |
| 5 | **Grounding, Scars, and Kinetic Impact** | Tiles cast unified directional shadows onto the framed arena; impacts show crisp hitstop, spring recoil, tapered ribbon trails, directional shards, and brief glaze dust decals. | Shadows or recoil exist, but shatter debris lingers too long or lacks directional weight. | Tiles float like pasted stickers with no contact shadow, no recoil, and zero trace on the arena. |
| 6 | **Native Sharpness and Bespoke Typography** | Canvas renders crisply at 2x native DPR on Retina; bundled display font matches the world; all counters use `tabular-nums`; HUD stays quieter than Band 3 telegraphs. | Canvas is sharp, but one secondary canvas label still falls back to a system font or numbers jitter slightly. | Soft upscaled 1x or 1.5x canvas blur on Retina, or default `Georgia` / `Arial` / bare `serif` visible on headers or plaques. |

---

## Ship Gate Summary

- **Ready to Ship:** 6/6 Pass (or 5/6 Pass + 1 Needs Polish with no readability impact), zero `canvas2d_visual_lint.mjs` errors, and `QB-04` 60fps verified.
- **Iterate One Cause:** 2+ Needs Polish items. Pick the single highest-impact root cause and run one focused pass.
- **Hold / Rework:** Any Fail on Pillar 1 (Value Separation), Pillar 4 (Lighting/Palette), or Pillar 6 (Native Sharpness), or any frame-pacing regression under `QB-04`.
