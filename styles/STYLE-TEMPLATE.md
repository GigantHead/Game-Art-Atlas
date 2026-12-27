# [Style Name] Art Guide

One-paragraph overview of what this style is, what player fantasy it serves best, and what engines or rendering targets it fits.

## 1. Pinnacle Benchmarks

List 3 to 6 celebrated games that represent the high-water mark of this art style. Focus on *why* each game succeeds visually, not just surface aesthetics.

| Benchmark Game | Signature Visual Lesson | What to Borrow | What to Avoid Copying Blindly |
| --- | --- | --- | --- |
| **Game A** | Core craft principle (value grouping, line weight, lighting, motion) | Concrete technique | Context-specific trope that will make your game look derivative |
| **Game B** | ... | ... | ... |

## 2. 5-Second Visual DNA

What a senior art director or player notices in the first five seconds of a screenshot or clip:
- **Value Architecture:** How background, midground, and foreground actors separate in grayscale.
- **Color Script:** Dominant hue families, shadow hue shift, and accent restraint.
- **Line, Edge & Surface Language:** Outlines, brushwork, pixel clusters, bevels, or material roughness.
- **Motion & Timing:** Frame stepping, squash-and-stretch, hitstop, or particle discipline.

## 3. Technical Implementation Recipe

Concrete, copyable math, shader patterns, canvas techniques, or asset pipeline rules. Keep instructions engine-honest and performance-aware.

### 3.1 Core Material / Rendering Setup
### 3.2 Lighting, Shadows & Atmosphere
### 3.3 Motion, VFX & Camera

## 4. Differentiation Levers

How a developer using this style avoids looking like a clone of the benchmark games:
1. **Material Swap:** Change the physical medium (e.g., ceramic vs. carved wood vs. risograph paper).
2. **Lighting / Time-of-Day Script:** Shift key/shadow temperature away from the genre default.
3. **Proportion & Silhouette Rules:** Exaggerate one readable structural trait.
4. **Diegetic HUD & Typography:** Anchor UI inside the world's craft language.

## 5. Anti-AI-Slop Checklist

Specific visual tells that expose a generic or rushed implementation of this style, and how to eliminate them:
- [ ] Pass the grayscale squint test (background, midground, and actors stay clearly separated).
- [ ] Zero default/unconfigured lighting, generic neon glows, or muddy gray shadows.
- [ ] Deliberate typography and diegetic UI framing (no bare system fallback fonts).
- [ ] Grounded contact shadows and readable silhouettes at both desktop and mobile scale.

## 6. Performance Guardrails & Verification

- **Frame Pacing:** Target 60 fps real-time (p95 <= 16.6 ms) on mid-range hardware.
- **Resolution & Crispness:** Render at native device pixel ratio without blurry upscaling.
- **Comfort Controls:** Offer a reduced-effects toggle for flashes, shake, bloom, or boil.
- **Verification:** Run any matching static linter in `tools/` and perform a blind before/after screenshot review at desktop and phone size.
