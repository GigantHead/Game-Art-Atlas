# Photoreal & Historical 3D Art Guide

Open craft reference for photorealistic and grounded historical 3D games in Unreal Engine 5 (UE 5.5+). Built for melee action, historical adventure, and atmospheric third-person titles that need to pass the 5-second visual test alongside AAA studio releases while holding 60+ fps on mid-range GPUs and 120+ fps on high-end hardware at $0 asset spend.

Core discipline: photorealism is never "turn every slider to Ultra." Real cameras convince the human brain through physical light transport, calibrated material entropy, cinema lens behavior, grounded motion weight, and spatialized acoustic craft, all engineered inside strict draw-call and frame-pacing budgets.

## 1. Pinnacle Benchmarks

| Benchmark Game | Signature Visual Lesson | What to Borrow | What to Avoid Copying Blindly |
| --- | --- | --- | --- |
| **Kingdom Come: Deliverance II** | Daylight atmospheric honesty, true medieval material wear, and grounded armored silhouette proportions | Overcast and low-sun bounce light, weathered wool/linen/steel contrast, authentic historical trim | Slow first-person lock-on pacing when building responsive third-person 1-vs-many melee |
| **Senua's Saga: Hellblade II** | Cinema lens optics, wet mud/cloth/skin micro-entropy, and physical weight in every strike | Clamped physical EV100 exposure, subtle film grain and shutter blur, close-up subsurface skin and battle grime | Narrow 2.39:1 letterbox framing or heavy post-processing that obscures flank threats |
| **Demon's Souls (PS5)** | Monumental chamfered stonework, moody key-vs-fill contrast, and crisp readable sparks against dark masonry | Photogrammetry stonework with deep rubble transitions, firelit specular glints on fluted plate | Over-saturated blue/orange LUT grading that turns historical stone into fantasy neon |
| **A Plague Tale: Requiem** | Warm practical firelight against cool dusk sky bounce, dense environmental storytelling, and cloth/debris grounding | Backlit smoke silhouettes, warm-cool temperature separation, lived-in clutter outside the playable lane | Heavy depth-of-field blur over active combat zones |
| **Chivalry 2 & For Honor** | Instant 0.5-second combat silhouette readability, clear guard stances, and heavy metallic impact choreography | High-contrast 3-phase attack arcs, steel-on-steel foley weight, distinct role silhouettes | Arcade floating HUD icons or glowing weapon trails that break photographic immersion |
| **Ghost of Tsushima** | Environmental wind/smoke directionality, uncluttered negative space, and diegetic combat cues | Backlit silhouettes against mist, crisp blade glints, minimal HUD during melee | Hyper-stylized foliage saturation when targeting documentary historical realism |
| **Bodycam / Unrecord (Optical Study)** | Why the human brain mistakes a real-time frame for real footage: unforgiving physical exposure, raw bounce light, lens imperfections, and micro-imperfect surfaces | High-contrast physical EV100 auto-exposure, subtle optical grain, micro chromatic aberration, and raw overcast/firelight honesty | Extreme wide fisheye distortion, aggressive camera shake, and crushed black shadows that destroy parry timing and spatial awareness |

### Default Target Blend (Grounded Historical Melee)
- **Visual look:** 35% *Kingdom Come: Deliverance II* (material honesty, historical wear) + 30% *Hellblade II* / *Demon's Souls PS5* (cinema optics, stonework, fire-on-steel speculars) + 20% *A Plague Tale: Requiem* (warm-cool dusk atmosphere, backlit smoke) + 15% *Chivalry 2* / *Ghost of Tsushima* (clean silhouettes, readable combat sparks).
- **Motion and melee feel:** 45% *For Honor* (committed guard stances, heavy arcs) + 25% *Chivalry 2* (cleave momentum, shield bounce) + 20% *God of War* / *Ghost of Tsushima* (crisp hitstop, readable parry ripostes) + 10% *Hellblade II* / *KCD2* (physical flinches, grounded footwork).

## 2. 5-Second Visual DNA & The 6 Photoreal Failure Modes

A senior art director judges a photoreal 3D screenshot or clip in five seconds. Most indie and AI-assisted realistic prototypes fail for the same six foundational reasons:

1. **Flat Locked Exposure + Fake Shadowless Fill Lights:** Dropping invisible unshadowed point lights around characters washes out contact shadows and makes steel look like matte gray clay.
2. **Destructive PBR Shaders:** Overwriting photogrammetry basecolor with flat tint multiplies, crushing normal strength below `1.0`, or dragging steel metalness down toward `0.3-0.6` turns scanned stone and forged plate into smooth CG plastic.
3. **Smooth Primitive or Code-Lofted Geometry:** Razor-sharp 90-degree edges, unchamfered walls, and smooth primitive armor shells scream "engine gray-box" regardless of how expensive the lighting is.
4. **Sterile CG Sharpness Without Cinema Optics:** Infinite depth of field, zero shutter motion blur, zero sensor grain, and perfectly clinical white balance trigger the uncanny CG look even with high-res scans.
5. **Ice-Skating Motion & Frozen Hands:** Unmatched root velocity, sliding feet, bind-pose fingers gripping weapons, and rigid capes clipping through heels break realism faster than low-res textures.
6. **Flat 2D UI Telegraphs & Soft Smoke Sprites:** Floating HUD text warnings ("HEAVY OVERHEAD"), boot chevrons, and soft low-contrast billboard sparks shatter immersion and clutter the silhouette.

### Core Visual DNA Targets
- **Value Architecture:** Even in photoreal lighting, pass the grayscale squint test. Keep background masonry and sky bounce quiet, frame focal silhouettes against backlit mist or warm practical firelight, and reserve the brightest specular spikes for moving blades, visor rims, and parry sparks.
- **0.5-Second Silhouette Readability:** Every combat role must read by silhouette and a 15 to 25% non-metal value accent (mantle, surcoat, shield stripe, collar) before anyone reads a health bar.
- **Material Entropy:** Nothing in a lived-in world is uniformly clean. Layer grime, wet hems, soot, scratches, and rain streaks so every surface carries history without stripping core metallic or dielectric response.

## 3. Technical Implementation Recipe (UE5)

### 3.1 Physically Based Lighting & Real-Camera Optics

Build lighting strictly from physical sky, sun, and practical fire sources. Delete every shadowless fill light in the scene.

- **Sky and GI Stack:** Use `SkyAtmosphere` + Movable `SkyLight` with `Real Time Capture` enabled + Lumen Global Illumination and Lumen Reflections set to `High` + Virtual Shadow Maps (`r.Shadow.Virtual.Enable=1`).
- **Practical Firelights (VSM-Safe):** Limit hero torch and brazier lights to 4 to 8 shadow-casting lights in the active arena. Keep their world transform strictly static and animate only intensity and color temperature (1800 K to 2600 K) so VSM static shadow pages remain cached instead of invalidating every frame.
- **Cinema Lens Optics (Borrowing Bodycam's Realism Without Breaking Playability):**
  - **Focal Length & FOV:** Use a 35 to 40 mm equivalent lens (60 to 62 deg horizontal melee FOV). Reject extreme fisheye lenses that distort weapon reach and parry distance.
  - **Physical Auto-Exposure (`EV100`):** Replace flat manual exposure with clamped physical `EV100` auto-exposure. Allow bright skies and fire cores to bloom naturally with subtle halation while clamping min/max EV so dark corners stay readable for melee defense.
  - **Shutter Motion Blur:** Subtle physical shutter blur (`0.35` to `0.45`, approximating a 180-degree cinema shutter) so fast weapon arcs feel weighty without smearing telegraph poses.
  - **Optical Imperfections:** Subtle fine Film Grain (`0.08` to `0.15`), micro Chromatic Aberration (`0.15` to `0.25` at screen edges only), and gentle background-only `f/4.0` Depth of Field that keeps the player and immediate melee ring tack-sharp.

### 3.2 Photogrammetry, Material Honesty & Micro-Entropy

- **Nanite Photogrammetry Environments ($0 Budget):** Author real level maps using permanently free Quixel Megascans on Fab and Poly Haven CC0 scans: chamfered masonry, undulating cobbles, rubble piles, splintered timber, and puddles. Preserve full scan chroma and `1.0` normal map intensity.
- **Surface Grounding with DBuffer Decals:** Enable `r.DBuffer=1` and layer grime, moss, soot, rainwater streaks, and persistent combat marks (scorch, dust, mud scuffs) across seams where walls meet the floor.
- **Calibrated PBR Material Table:**

| Surface | BaseColor / Specular Notes | Metallic | Roughness | Extra Craft Lever |
| --- | --- | --- | --- | --- |
| **Bare / Oiled Forged Steel** | Cool-neutral iron albedo (`0.56-0.68` linear) | `0.95-1.0` | `0.14-0.36` | Enable `r.AnisotropicMaterials=1`, `Anisotropy 0.35-0.60`, tangent aligned along armor flutes |
| **Aged Oak / Shield Wood** | Warm desaturated grain, dark edge wear | `0.0` | `0.58-0.82` | Iron rim trim on separate metallic mask |
| **Heavy Wool / Surcoat Cloth** | Deep dyed non-metal accents (15-25% of silhouette) | `0.0` | `0.78-0.95` | UE `Cloth` shading model + `0-28 cm` world-Z wet-hem darkening and roughness drop |
| **Human Skin (Close-Up)** | Free Epic MetaHuman heads/hands or scanned pores | `0.0` | `0.38-0.55` | `Subsurface Profile` shading model for warm ear/cheek light transmission |
| **Wet Cobbles & Puddles** | Height-lerped puddle mask in stone crevices | `0.0` | `0.04-0.12` (wet) / `0.65-0.88` (dry) | Blend 2 to 3 time-scrolled concentric procedural ripple normals inside puddle mask (zero particles) |

- **Near-Zero-Cost Atmospheric Multipliers (Under 0.8 ms GPU Total):**
  - **Anisotropic Fluted Steel (~0.15 ms):** Align anisotropic tangents along plate flutes and bevels so firelight stretches into authentic curved metallic highlights.
  - **Zero-Particle Puddle Ripples (~0.10 ms):** Drive concentric raindrop rings directly in the terrain/courtyard pixel shader rather than spawning rain splash particles.
  - **Visor Breath Vapor & Backlit Smoke (~0.35 ms):** Tiny pooled GPU Niagara breath puffs from visors on idle/recovery exhales, plus 3 to 4 slow-drifting backlit smoke wisps behind focal archways and braziers so dark armored silhouettes pop like oil paintings in motion.
- **Dynamic Battle Wear (`MPC_BattleWear`):** Drive progressive soot, wet mud, scratches, and battle grime through a Material Parameter Collection across combat waves. Never let dirt masks drag bare steel metalness into muddy plastic; mask mud cleanly in crevices and lower hems while keeping raised fluted edges bright.

### 3.3 Weighty Melee Motion, 1-vs-Many Crowd Choreography & Acoustic Weight

#### Character Rigging & Locomotion
- **Core Stack:** `USkeletalMeshComponent` + AnimBP + Motion Matching (`PoseSearch`, e.g., Epic's free Game Animation Sample Project) + Control Rig Foot Locking IK (eliminates ice-skating).
- **Physical Secondary Motion:** Attach Chaos Cloth collision capsules to thighs, calves, and heels so cloaks and tabards never clip through sprinting legs. Layer 3 static additive hand-grip poses on `hand_l` and `hand_r` so fingers wrap weapon hafts naturally instead of freezing in bind pose.
- **3-Phase Strike Montages:** Author upper-body layered Montages split into Windup, Release, and Recovery with `AnimNotifyState` hit windows:
  - Player Light Strike windup: `180-230 ms`
  - Player Heavy Strike windup: `380-480 ms`
  - Boss / Captain Heavy Overhead windup: `650-850 ms`
  - Post-parry Riposte: `160 ms`
- **Impact Physicality:**
  - **Synchronized Hitstop (`33-115 ms`):** Freeze attacker pose, victim pose, and trigger a directional camera kick at the exact same frame. Never freeze only the attacker while the victim keeps sliding.
  - **Physics Control Flinches & Deaths:** Blend UE5 Physics Control upper-body hit flinches on non-lethal impacts, and route lethal blows into 4 readable death archetypes blended into ragdolls.
  - **Physical Shield Recoil:** On a blocked strike, drive a `180-240 ms` blade-rebound arc along the shield normal while preserving a `140-180 ms` defensive input buffer so blades visibly bounce off oak and steel instead of clipping or eating the player's next parry.

#### Deterministic 3-Ring `CrowdDirector` (1-vs-Many Melee)
- **Inner Ring (Active Threat):** Issue only 1 to 2 staggered Attack Tokens at a time so combat feels intense without degenerating into unreadable simultaneous dogpiles.
- **Mid Ring (Living Pressure):** Soldiers circle, shift guards, feint, and fill gaps rather than standing idle. Hook multi-kills and shield-wall breaks into a `320-480 cm` `MoraleShock` pulse: Mid-Ring foes pause Attack Token requests for `0.6-0.9 s`, half-step flinch back, raise shields, snap heads toward the fallen ally, and bark a warning.
- **Outer Ring (Formation Advance):** Hold formation and feed replacements smoothly as Inner/Mid slots open.
- **Zero Blind Off-Screen Cheap Shots:** Any off-camera threat must broadcast a `600-750 ms` spatialized audio flank cue and a brief `220 ms` diegetic Niagara blade glint at screen edge rather than floating HUD warning text.

#### Acoustic Weight & Diegetic Zero-HUD Cues
- **MetaSounds 3D Spatial Foley ($0 Budget):** Replace procedural beep/sine stingers and per-cue object allocations with pooled 3D-spatialized `UMetaSoundSource` components fed by royalty-free recorded foley (e.g., Sonniss GDC Game Audio Bundles and Freesound CC0 packs). Layer 4 to 6 round-robins with `+/- 1.5` semitone velocity pitch scaling per surface:
  - Steel-on-steel harmonic ring + low `60-95 Hz` sub-bass transient punch
  - Hardwood shield thud + iron rim rattle
  - Plate and maille impact cuts
  - Weighted boot clanks triggered directly from Control Rig foot-plant IK notifies
  - Leather creaks on guard shifts, routed through a lightweight stone courtyard early-reflection reverb submix
- **Diegetic Zero-HUD Signals (~0.05 ms):** Replace floating text and cluttered bars with physical cues: heavy helmeted breathing + subtle peripheral desaturation below 35% health, shield wood creak + arm micro-tremor under low poise, and a subtle heated blade-edge sheen + low iron hum at peak momentum.

## 4. Differentiation Levers

Photoreal historical 3D games risk looking like generic medieval asset packs unless you push at least three deliberate identity levers:

1. **Historical Armor & Architecture Specificity:** Pick one concrete era and region (e.g., late-15th-century German Gothic fluting and rolled rims, 12th-century Norman stone, or rain-soaked coastal slate) instead of generic fantasy plate.
2. **Time-of-Day & Weather Script:** Move away from flat noon sun. Cold amber dusk against slate-blue overcast, wet post-storm cobbles, or ash-lit dawn creates instant chromatic separation between cool shadows and warm practical fire.
3. **Distinct Silhouette Proportions & Accents:** Give every enemy archetype a unique headgear silhouette (sallet, kettle hat, fluted armet, tight cowl), subtle scale separation (`0.91x` scouts to `1.07x` captains), and one muted heraldic cloth accent.
4. **Camera & Audio Personality:** Pair a tight over-shoulder melee camera (pulling back `+45 to +75 cm` dynamically when 3 or more foes surround the player) with resonant stone acoustics and visor breathing so combat feels claustrophobic yet legible.

## 5. Anti-AI-Slop Checklist

- [ ] Zero fake shadowless fill lights; all bounce light comes from `SkyAtmosphere`, `SkyLight` Real Time Capture, Lumen GI, and 4 to 8 static-transform practical lights.
- [ ] Photogrammetry basecolor, roughness, and `1.0` normal detail are preserved intact (no plastic flat-color multiplies or low-metalness steel).
- [ ] Every armor piece and wall edge has real chamfered bevels, flutes, or rolled rims; zero raw engine primitives in the camera frustum.
- [ ] Camera uses a real 35 to 40 mm cinema lens profile with clamped `EV100` auto-exposure, subtle shutter blur, and fine grain (no sterile CG sharpness and no playability-breaking fisheye).
- [ ] Characters pass the grayscale squint test and read by role silhouette in under 0.5 seconds.
- [ ] Zero foot-sliding (Control Rig Foot IK active), fingers grip weapons via additive poses, and cloth clears sprinting heels via collision capsules.
- [ ] Hitstop freezes attacker, victim, and camera together; zero HUD text telegraphs or boot chevrons remain on screen.
- [ ] Audio uses pooled 3D MetaSounds with recorded foley round-robins and zero per-cue runtime allocations.

## 6. Performance Guardrails & Verification

Photorealism fails if frame pacing stutters. Most UE5 performance ceilings come from hidden foundational overhead (hundreds of modular actor components, live Material Instance Dynamics, and unthrottled crowd ticks) rather than Lumen itself.

### 6.1 Foundational UE5 Optimization Checklist
- **Consolidate Character Components:** Merge modular armor and body pieces once at load (`FSkeletalMeshMerge` or UE5 Mutable) into **1 `USkeletalMeshComponent` per fighter** with 2 to 3 material slots (Shared Trim Sheet, Cloth/Heraldry, Skin). Never spawn dozens of movable `UStaticMeshComponent`s per character.
- **Kill MID Bloat:** Replace hundreds of per-actor `UMaterialInstanceDynamic` instances with `SetCustomPrimitiveDataFloat` for dye tint, mud, blood, and hit-flash so UE5 hardware auto-instancing stays active.
- **Tiered Crowd Tick:** Use `AnimationBudgetAllocator` and `SignificanceManager`. Inner Ring (player + boss + closest 5 foes) runs full-rate AnimBP, Motion Matching, Foot IK, and Physics Control; Mid Ring runs throttled interpolated evaluation; Outer/inactive waves tick off until active.
- **Upscaling, Shadows, Textures & Fog Hygiene:**
  - Enable Temporal Super Resolution: `r.AntiAliasingMethod=4` at 67 to 75% internal screen percentage (replaces heavy native TAA + 4096 4-cascade CSM with sharper metallic specular stability).
  - Keep practical firelights stationary in transform so VSM static pages stay cached.
  - Pack Ambient Occlusion, Roughness, and Metallic into single ORM textures.
  - Relax Volumetric Fog from ultra defaults to `r.VolumetricFog.GridPixelSize=8` and `r.VolumetricFog.GridSizeZ=64` to `96`.
  - Keep GPU Niagara systems pooled with low overdraw.
- **Deterministic Frame Pacing:** Run gameplay simulation on a fixed-timestep accumulator (`PrevState -> CurrState`) and interpolate all characters, moving props, and the camera pivot using the exact same presentation `alpha` timestamp so 60, 120, and 144 Hz displays never show camera-vs-character micro-judder.

### 6.2 Frame-Time Engineering Targets

Measure p50, p95, p99 frame times, worst hitch, and longest missed-frame streak over the busiest 10 seconds of combat (cold and warm, device named). Never claim performance from still screenshots.

| Subsystem | Mid-Range Target (60+ fps, <= 16.6 ms) | High-End Target (120+ fps, <= 8.3 ms) |
| --- | --- | --- |
| Game Thread (Sim + CrowdDirector + MetaSounds) | <= 3.5 ms | <= 2.2 ms |
| Animation + Chaos Cloth + Physics Control | <= 2.5 ms | <= 1.4 ms |
| Base Pass (Nanite + Unified Characters + Aniso + Ripples) | <= 3.8 ms | <= 1.8 ms |
| Lumen GI + Lumen Reflections (High) | <= 3.2 ms | <= 1.5 ms |
| Virtual Shadow Maps (Sun + 4 to 8 Static Practical Lights) | <= 1.8 ms | <= 0.8 ms |
| Volumetric Fog + Pooled Niagara + TSR Post | <= 1.8 ms | <= 0.6 ms |
| **Total Frame Budget** | **<= 16.6 ms** | **<= 8.3 ms** |

### 6.3 Verification Protocol
- Capture labeled before/after screenshots and 10-second combat clips at native resolution (always label captures as Playable Build, Scripted Capture, Offline Render, or Concept Art).
- Run a grayscale squint audit on the busiest melee frame to verify 0.5-second role readability and figure-ground separation.
- Validate zero-HUD readability by fighting a full wave with all floating text and indicators disabled.

## 7. 3D Character Asset Sourcing, Commercial Licensing & Storefront Disclosure

Sourcing decides both the close-up look and whether a shipped build can be sold worldwide. Treat license territory, redistribution limits, and storefront AI disclosure as production constraints, and re-read the license attached to the exact files you download before those files enter a release build. Licenses change between model versions.

### 7.1 Zero-AI-Disclosure AAA Character Path
For hero faces and bodies that must survive a close camera, prefer a hand-authored or scanned pipeline over raw generated meshes:

- **Photoreal face and body generators** such as Unreal Engine MetaHuman Creator supply production faces, bodies, and rigs under Epic's engine terms. Confirm the current MetaHuman license before shipping outside Unreal if that ever applies.
- **Hand-authored or scanned modular armor, clothing, and weapon packs**, plus scanned PBR materials. Epic's permanently free Paragon characters and Quixel Megascans on Fab are strong donors for plate, leather, cloth, and scanned metal, wood, stone, and fabric. Respect trademark rules: do not use the Paragon name in marketing.
- Assets from this path are not generative-AI outputs, so they do not by themselves require a storefront "Pre-Generated AI" disclosure. Kitbash, retarget, and re-texture them into one material language so donor packs do not read as mixed art styles.

### 7.2 Open-Source Image-to-3D Licensing Traps
Check territorial clauses before shipping generated 3D meshes globally.

- The Tencent Hunyuan3D 2.0 and 2.1 Community Licenses define the Territory as worldwide excluding the European Union, the United Kingdom, and South Korea. The 2.1 license also says you must not use, reproduce, modify, distribute, or display the Works, or any Output or results of the Works, outside that Territory. That restriction reaches generated 3D outputs, so a worldwide storefront release cannot rely on the community license alone. A separate commercial license from Tencent would be required, and products with more than 1 million monthly active users must request a license even inside the Territory.
- Prefer permissively licensed alternatives such as Microsoft TRELLIS.2 or TripoSG, commonly published under the MIT license, and still re-check the license of the exact weights, including any bundled image encoder.
- Use image-to-3D tools strictly for rigid prop or armor high-poly sculpt bases. Expect dense static triangles, no skeleton, no animation, and baked lighting. Retopologize, bake, and re-texture those bases with scanned PBR maps before they ship. Do not use raw generated meshes as final rigged hero bodies.
- Pure generated outputs can have weak copyright protection on their own. Substantial retopology, modification, and hand or pipeline texturing is part of making them production assets, not a substitute for a clean license.

### 7.3 Agent-Accessible Rigged Character Databases
Databases such as OpenGame GCD ([https://opengame.io/gcd](https://opengame.io/gcd), MCP [https://characters.opengame.io/mcp](https://characters.opengame.io/mcp)) provide thousands of free rigged GLB and FBX characters and retargetable animations for rapid prototyping and crowd variety. OpenGame states the characters are free to use in games you sell, with no credit required, and that you must not redistribute the characters or animations, including inside a package, library, or asset pack. The remote MCP server needs no API key.

Two production rules:

1. **Budget and grade the mesh.** Raw AI-generated characters often arrive around 150k to 200k triangles. Decimate them to about 35k to 55k triangles at LOD0, and to 6k or fewer at LOD2 and LOD3. Color-grade albedo so the cast matches scene albedo discipline. Inspect the actual 3D file, not only the 2D turnaround: faces and fingers on the mesh can be softer than the preview.
2. **Isolate AI-generated content.** Keep AI-generated assets in a dedicated content folder. Shipping them triggers the storefront Pre-Generated AI Content Disclosure on platforms such as Steam. Record the source and license of every imported character so disclosure and territory checks stay auditable.

Use these databases for prototypes, enemies, and crowd variety. For close-up heroes, prefer the zero-disclosure path in 7.1 unless the generated mesh has been inspected, budgeted, graded, and accepted with disclosure.
