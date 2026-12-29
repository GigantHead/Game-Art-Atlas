# Game Art Atlas

An open, interactive encyclopedia of game art styles, pinnacle benchmark games, differentiation techniques, anti-AI-slop craft playbooks, and zero-dependency visual lint tools by **Gigant Head**.

Most indie and AI-assisted prototypes look generic in the first five seconds: muddy midtones, smooth plastic PBR lighting, harsh default glows, flat system fonts, and ungrounded silhouettes. **Game Art Atlas** documents what actually separates celebrated, studio-grade games from generic prototypes, and gives you concrete shader recipes, 2D canvas techniques, critic rubrics, and automated CLI checks to build a visual identity that stands out.

## Explore the Interactive Atlas

Open [`index.html`](index.html) directly in any modern browser. There is zero build step and zero external dependencies, and the repository is ready for GitHub Pages out of the box.

Inside the interactive atlas:
- **Style Explorer:** Filterable cards across 2D, 3D, live, and planned styles, with deep inspection views covering pinnacle benchmark games, 5-second visual DNA, differentiation recipes, and direct links to each guide.
- **Lab 1: 3-Band Value Hierarchy & Grayscale Squint Inspector:** Live HTML5 Canvas comparison toggling between muddy default values and studio 3-band value architecture, complete with a real-time grayscale squint toggle and luminance readouts.
- **Lab 2: Stylized Shading & Impact Choreography Sandbox:** Switch between Flat/Plastic Default, Cel-Shaded NPR, and Hand-Painted Warm Atelier, then click anywhere on the canvas to trigger hitstop, squash-and-stretch recoil, tapered trails, and directional impact debris.
- **5-Second Professional Checklist & CLI Quick-Start:** Interactive pre-ship audit checklist with copyable lint commands.

## Included in v1

### Art Style Guides (`styles/`)
| Style | Dimension | Pinnacle Benchmarks | Guide |
| --- | --- | --- | --- |
| **Stylized NPR 3D** | 3D (WebGL / Three.js) | *The Wind Waker*, *Cuphead* (in 3D), *Guilty Gear Xrd/Strive*, *Breath of the Wild*, *Hi-Fi Rush*, *Sable* | [`styles/stylized-npr-3d.md`](styles/stylized-npr-3d.md) |
| **Handcrafted 2D Canvas** | 2D (HTML5 Canvas) | *Hades*, *Bastion*, *Okami*, *Nine Sols*, *Balatro*, *Shatter* | [`styles/handcrafted-2d-canvas.md`](styles/handcrafted-2d-canvas.md) |
| **Photoreal & Historical 3D** | 3D (Unreal Engine 5) | *Kingdom Come: Deliverance II*, *Hellblade II*, *Demon's Souls (PS5)*, *A Plague Tale: Requiem*, *Chivalry 2*, *For Honor*, *Bodycam* (optics) | [`styles/photoreal-realistic-3d.md`](styles/photoreal-realistic-3d.md) |
| **Planned Styles** | 2D & 3D | High-Bit Pixel Art, PS1/N64 Retro 3D, Painted Isometric Diorama, Halftone Ink 3D, Stop-Motion Clay, Atmospheric Silhouette | [`styles/ROADMAP.md`](styles/ROADMAP.md) |

### Craft Playbooks (`guides/`)
- [`guides/ai-visual-iteration-playbook.md`](guides/ai-visual-iteration-playbook.md): Push/Kill/Leave Alone revision loops, the 200% plastic check, fresh-eyes defect passes, shared timing, AI visual blind spots, and the AAA rendering upgrade pass.
- [`guides/game-feel-and-visual-feedback.md`](guides/game-feel-and-visual-feedback.md): Tactile feedback, hitstop, anticipation, follow-through, readable motion, and camera restraint.
- [`guides/browser-3d-60fps-craft.md`](guides/browser-3d-60fps-craft.md): Low-cost 60 fps browser 3D craft: roughness breakup, baked AO and HDR environment lighting, contact-driven surface feedback, and camera blur restraint.

### Visual Lint Tools & Critic Rubrics (`tools/`)
Zero-dependency Node.js ESM CLI linters that catch common visual regressions before they reach a build, paired with blind A/B art-director rubrics. See [`tools/README.md`](tools/README.md) for full rule tables and options.

```bash
# Audit a stylized 3D / Three.js codebase
node tools/npr_visual_lint.mjs path/to/your-3d-game

# Audit a handcrafted 2D HTML5 Canvas codebase
node tools/canvas2d_visual_lint.mjs path/to/your-2d-game
```

| Tool / Rubric | Purpose |
| --- | --- |
| [`tools/npr_visual_lint.mjs`](tools/npr_visual_lint.mjs) | Flags linear toon ramps, leftover PBR materials, gray/black shadows, unclamped outlines, ACES color crush, and unclamped frame deltas. |
| [`tools/npr-critic-rubric.md`](tools/npr-critic-rubric.md) | Blind A/B review sheet for stylized 3D visual passes. |
| [`tools/canvas2d_visual_lint.mjs`](tools/canvas2d_visual_lint.mjs) | Flags low DPR clamps, heavy `shadowBlur` halos, uncontained neon hexes, default system fonts, and uncached loop gradients. |
| [`tools/canvas2d-critic-rubric.md`](tools/canvas2d-critic-rubric.md) | 5-second professional art-director rubric for 2D Canvas games. |

## Adding a New Art Style

Game Art Atlas is designed to grow into a comprehensive reference of distinct visual directions. To contribute a new style:

1. Copy [`styles/STYLE-TEMPLATE.md`](styles/STYLE-TEMPLATE.md) to `styles/<your-style-slug>.md`.
2. Fill in the six core sections: **Pinnacle Benchmarks**, **5-Second Visual DNA**, **Technical Implementation Recipe**, **Differentiation Levers**, **Anti-AI-Slop Checklist**, and **Performance Guardrails**.
3. Add a matching entry to the `STYLES` array in `index.html` so it appears in the interactive Style Explorer.
4. Optional but encouraged: add a zero-dependency lint script and blind critic rubric in `tools/`.

## License

MIT License. See [`LICENSE`](LICENSE).
