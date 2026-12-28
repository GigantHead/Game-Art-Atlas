# Art Style Roadmap

Game Art Atlas includes three battle-tested live guides (**Stylized NPR 3D**, **Handcrafted 2D Canvas**, and **Photoreal & Historical 3D**) and expands toward a full interactive library of distinct game art styles. Each planned entry follows [`STYLE-TEMPLATE.md`](STYLE-TEMPLATE.md) and pairs pinnacle benchmark breakdowns with concrete implementation recipes and differentiation levers.

## Planned Styles

### 1. Modern High-Bit Pixel Art (HD-2D & Crisp Low-Res)
- **Pinnacle Benchmarks:** *Celeste*, *Eastward*, *Hyper Light Drifter*, *Sea of Stars*, *Blasphemous*
- **Core Focus:** Hue-shifted pixel ramps, sub-pixel discipline (no rotated/mismatched texels), dynamic 2D normal-mapped lighting without muddying cluster readability, and parallax atmospheric depth.
- **Differentiation Levers:** Unconventional canvas resolutions, restricted 16-to-32 color indexed palettes, and hybrid painterly skyboxes.

### 2. Low-Poly PS1 / N64 Retro 3D
- **Pinnacle Benchmarks:** *Signalis*, *A Short Hike*, *Crow Country*, *Pseudoregalia*, *Dread Delusion*
- **Core Focus:** Crisp nearest-neighbor low-res textures, vertex lighting and baked vertex-color AO, deliberate internal resolution scaling, optional dithering, and clean silhouette economy over raw triangle count.
- **Differentiation Levers:** Modern lighting/fog contrast paired with retro geometry, warm storybook palettes instead of default gritty horror brown, and smooth modern camera feel.

### 3. Painted Isometric Diorama
- **Pinnacle Benchmarks:** *Disco Elysium*, *Tunic*, *Monument Valley*, *Death's Door*, *Bastion*
- **Core Focus:** Miniature architectural framing, orthographic/low-FOV lens clarity, directional sunlight with warm bounce fill, tilt-shift depth restraint, and tactile surface wear.
- **Differentiation Levers:** Cutaway architectural cross-sections, tactile paper/clay/porcelain surface language, and expressive cast-shadow storytelling.

### 4. Comic Book / Halftone Ink 3D
- **Pinnacle Benchmarks:** *Hi-Fi Rush*, *Sable*, *Jet Set Radio*, *Borderlands*, *Into the Spider-Verse* inspired 3D
- **Core Focus:** Screen-space depth/normal crease lines, hatched shadow inks, Ben-Day halftone gradients, onomatopoeia/graphic VFX bursts, and stepped character animation on 2s and 3s.
- **Differentiation Levers:** European ligne claire (Moebius) pastel palettes vs. bold American pulp ink vs. Japanese manga screentone contrast.

### 5. Tactile Claymation & Stop-Motion Craft
- **Pinnacle Benchmarks:** *The Midnight Walk*, *Harold Halibut*, *Hylics 2*, *Yoshi's Crafted World*, *Lumino City*
- **Core Focus:** Micro-imperfections (thumbprints, tool marks, matte subsurface scatter), miniature macro depth of field, warm practical studio lighting, and stepped 12-to-15 fps motion cadence.
- **Differentiation Levers:** Mixing physical craft materials (felt, cardboard, ceramic, wire) with sharp silhouette readability for fast gameplay.

### 6. Atmospheric Minimalist Silhouette
- **Pinnacle Benchmarks:** *INSIDE*, *Limbo*, *GRIS*, *Alto's Odyssey*, *Hollow Knight* (layered foreground framing)
- **Core Focus:** Extreme value economy, multi-plane parallax fog, rim-lit focal silhouettes, sparse accent color reserved strictly for interactive cues, and environmental storytelling through scale.
- **Differentiation Levers:** Watercolor wash skies (*GRIS*) vs. monochrome volumetric fog (*INSIDE*) vs. warm desert dusk gradients (*Alto*).

## Live Guides

- [**Stylized NPR 3D**](stylized-npr-3d.md): Hard cel-shaded ramps, cool hue-shifted shadows, selective ink hulls, and stepped timing.
- [**Handcrafted 2D Canvas**](handcrafted-2d-canvas.md): 3-band value separation, pre-baked tactile atlases, warm quarter-res bloom, and 2x native DPR.
- [**Photoreal & Historical 3D**](photoreal-realistic-3d.md): Physical UE5 lighting, cinema lens optics, Nanite photogrammetry, weighty melee motion, 3-ring crowd choreography, MetaSounds foley, and 60/120 fps performance engineering.
