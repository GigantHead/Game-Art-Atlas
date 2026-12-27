# Handcrafted 2D Canvas Art Guide

Open craft reference for handcrafted 2D HTML5 Canvas games. Use this guide when an existing 2D game plays well but still triggers a senior art director's 5-second "AI slop" alarm.

**Goal:** make every frame look intentionally painted, lit, and assembled by one studio art director, not stitched together from unrelated prompts and default Canvas 2D glow calls.

---

## 1. The 5-Second Professional Test

Senior game artists, art directors, and publishers judge a 2D game in the first five seconds on five signals:

1. **Cohesion:** do the background, tiles, actors, bosses, and UI share one light direction, one material language, and one stroke weight?
2. **Value separation:** in grayscale, can you spot the player, projectile, weakest target, and danger telegraph in under 100ms?
3. **Surface discipline:** do small sprites (40px to 80px wide) read as bold, clean silhouettes rather than shrunk illustrations turned into pixel mud?
4. **Lighting honesty:** are glows warm, intentional, and composited cleanly, or are they muddy `ctx.shadowBlur` halos in neon cyan and magenta?
5. **Tactile grounding:** do objects cast unified shadows, recoil on impact, and leave brief evidence of play on the arena?

---

## 2. Reference Blend: Hand-Painted Porcelain Atelier

For handcrafted 2D arcade, action, or puzzle-action web games, a proven high-craft blend is:

- **50% Okami and Nine Sols (restraint and ink discipline):** quiet sumi-e ink-wash backdrops, single bold motifs that stay readable at small sprite sizes, asymmetric hand-painted focal art, crisp vermilion telegraphs.
- **30% Hades and Bastion (value control and warm kiln lighting):** strict three-band value architecture, warm upper-left key light against cool shadow mats, grounded tile edge thickness and cast shadows.
- **20% Balatro and Shatter (tactile recoil and kinetic clarity):** spring-damped hit recoil, subtle paper/ceramic surface grain, velocity-aligned shatter shards, architectural arena framing.

Adapt the material theme per game, but keep the three-band value discipline, bounded color script, and Canvas 2D technical rules studio-wide.

---

## 3. Three-Band Value Architecture and the Grayscale Squint Test

Value contrast does the real readability work; hue is secondary. Lock every 2D arena to three non-overlapping luminance bands:

| Band | Target Luminance | What Belongs Here | What Never Belongs Here |
| --- | --- | --- | --- |
| **Band 1: Background / Arena Mat** | **15% to 26%** | Quiet ink-wash mats, subtle architectural grain, low-frequency atmospheric mist | Bright moons, snow peaks, high-contrast AI wallpapers, busy linework |
| **Band 2: Playfield Props / Bricks / Terrain** | **42% to 64%** | Glazed tiles, walls, grounded interactive obstacles, readable state cracks | Pure white specular washout or dark silhouettes that sink into Band 1 |
| **Band 3: Active Actors / Ball / Telegraphs** | **88% to 100%** | Ball/orb, tapered motion ribbon, paddle strike edge, danger telegraphs, impact flashes | Static decorative UI or background props |

### The Grayscale Squint Test
Desaturate a live gameplay screenshot to pure luminance and blur it slightly (2px to 4px Gaussian). If you cannot spot the ball, the paddle, the next priority target, and any incoming hazard in under one second, value hierarchy has failed. Fix values before adding any particle effect or shader.

---

## 4. Bounded Color Scripts and Eliminating Style Drift

Multi-prompt AI art fails because each asset was generated in isolation with its own camera, light angle, saturation, and line weight (for example, a warm matte tabletop next to an icy blue wallpaper next to glossy 3D boss stickers).

- **Write a one-page Art Bible before painting or generating:** lock one light angle (default: upper-left warm key light), one shadow tint (cool indigo or deep charcoal, never muddy black), one primary accent, and one danger telegraph hue.
- **Limit each arena to 5 to 7 active swatches:** 1 deep mat tone, 1 architectural frame material, 3 to 4 playfield material glazes, 1 hero highlight (gold/ivory), and 1 danger telegraph (vermilion).
- **Retire generic HTML5 neon:** ban raw `#55ffef`, `#3affdf`, `#00ffff`, and `#ff00ff` strokes and glows unless the game's intentional art bible is an authentic retro-vector world.

---

## 5. Pre-Baked Offscreen Sprite and Material Atlases

Never shrink a dense illustration into a 60x22px tile and expect it to stay crisp.

- **Simplify micro-detail at sprite scale:** one bold, unmistakable motif per tile. Remove tiny floral branches, microscopic fish, or stacked decorative badges that turn to noise below 64px wide.
- **Pre-bake once at boot or DPR change:** render beveled tile faces, subtle ceramic/paper grain, warm upper-left specular sweeps, and progressive damage/crack states onto an offscreen canvas cache keyed by type, damage stage, and DPR.
- **No per-frame gradient churn in tight loops:** avoid calling `createLinearGradient`, `createRadialGradient`, or `createPattern` inside per-brick or per-particle `for` loops every frame. Cache the sprite or gradient once and stamp it with `drawImage`.
- **Non-color state cues:** pair hue with silhouette, stud count, bevel thickness, or progressive crack lines so every gameplay state reads in grayscale and for color-blind players.

---

## 6. Replace `ctx.shadowBlur` with Quarter-Resolution Offscreen Warm Bloom

Per-frame `ctx.shadowBlur` (especially values of 16px to 52px) is both a performance tax and a visual tell: it creates flat, muddy halos that look like 2012 browser games.

- **Build one shared offscreen bloom buffer at 1/4 canvas resolution** (width/4 by height/4).
- Clear the bloom buffer each frame, draw only emissive sources into it (orb core, impact spark cores, ultimate charge, danger telegraphs) in warm kiln hues (gold, amber, ivory, vermilion), optionally apply a light blur or two-step downsample, and composite it over the main canvas with `ctx.globalCompositeOperation = 'lighter'` at controlled alpha (0.35 to 0.65).
- Keep `ctx.shadowBlur` strictly out of hot 60fps entity loops (or below small subtle values on static cached surfaces only).

---

## 7. Native DPR Scaling and Crisp Canvas Hygiene

A 2D game that clamps resolution to `1.5x` on a `2x` or `3x` Retina display immediately looks soft next to native UI text.

- **Native DPR floor:** set backing store density to at least `Math.min(2, window.devicePixelRatio || 1)` (or full native DPR when `QB-04` frame times stay comfortably under budget). Never hard-cap gameplay canvases at `1.5x` or `1.0x`.
- **Dynamic step-down only on measured slowness:** if p95 frame time exceeds 14ms on a low-end device, step down gracefully rather than punishing every Retina display by default.
- **Crisp alignment:** snap static UI/HUD strokes and canvas text coordinates to integer pixels (`Math.round`) and set `ctx.imageSmoothingEnabled` intentionally (true with `imageSmoothingQuality = 'high'` for painterly sprites, false for pixel art).
- **Guard resize handlers:** debounce or gate canvas resizes and clamp max backing dimensions so extreme zoom or ultrawide windows cannot blow GPU memory.

---

## 8. Grounding, Unified Shadows, and Persistent Battle Scars

Sprites look like pasted stickers when they float over an arena with no contact shadow and leave no trace when destroyed.

- **Unified directional cast shadows:** give every seated playfield tile and hero object a consistent offset drop shadow (for example, +2px X, +4px Y, cool indigo at 0.35 to 0.45 alpha) matching the upper-left key light.
- **Architectural framing:** seat the playfield inside a crafted border (carved walnut, matte brass rails, subtle recessed bevel) so the arena feels like a physical table or shrine, not a browser rectangle.
- **Persistent battle-scar decal canvas:** keep one offscreen decal layer between the arena mat and the bricks. When a tile cracks or shatters, stamp faint glaze powder, ceramic chips, or kiln scorch marks onto the decal layer. Clear or fade it cleanly between waves. Cost is near zero per frame because it is one `drawImage` blit.

---

## 9. Kinetic Impact Choreography

Static polish still feels dead without physical feedback:

- **Hitstop:** 20ms to 45ms micro-freeze on heavy breaks, armor cracks, or guardian weak-point hits.
- **Spring recoil:** give struck tiles, paddles, and combo seals a brief damped spring kick or tilt instead of instant linear snap.
- **Tapered motion ribbons:** replace dot-trails with a tapered calligraphic ink or gold ribbon that narrows smoothly behind the ball.
- **Velocity-aligned shards:** eject porcelain chips and dust along the impact normal and ball velocity vector, fading out quickly (200ms to 450ms) so debris never blocks the next bounce.

---

## 10. Typography and Diegetic HUD Framing

Default system fonts (`Georgia`, `Times New Roman`, bare `Arial`, bare `serif` / `sans-serif`) in canvas headers or buttons instantly scream prototype.

- **Bundle one open-licensed display font** (WOFF2, under 50KB, SIL OFL or Apache 2.0, license file included in `assets/`) that matches the world's material identity (for example, a carved display serif such as Cinzel or Cormorant Garamond SemiBold for a ceramic/atelier world, or a sharp geometric display face for a sci-fi world).
- **Enforce tabular numerals:** set `font-variant-numeric: tabular-nums` on every score, multiplier, timer, and wave counter so numbers never jitter horizontally during combos.
- **Diegetic framing:** anchor HUD counters in physical world accents (lacquer seals, brass kiln heat gauge, matte paper plaques) and keep HUD ink strictly quieter than Band 3 gameplay telegraphs.

---

## 11. Performance Guardrails

Visual craft never excuses dropped frames or slow cold boot:

- **60fps pacing:** keep desktop and mobile p95 frame time under 16.6ms (target under 12ms on desktop) after lifting DPR to 2x.
- **Cache aggressively:** pre-bake tile faces, backgrounds, and static guardian halos once; keep hot loops free of layout reads (`clientWidth`), string font parsing churn, and uncached gradient allocations.
- **Asset budget:** bundle only the WOFF2 weights and WebP atlases the build actually uses. Verify cold launch and offline load stay fast with zero console errors.

---

## 12. Verification Workflow

1. Run `node tools/canvas2d_visual_lint.mjs path/to/game` read-only to catch DPR clamps, heavy `shadowBlur`, neon palette leaks, default system fonts, and uncached loop gradients.
2. Capture same-state before/after screenshots (desktop 1440px Retina and mobile width) plus a desaturated grayscale squint frame.
3. Score the pair blind using [canvas2d-critic-rubric.md](../tools/canvas2d-critic-rubric.md).
