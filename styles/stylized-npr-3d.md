# Stylized NPR 3D Art Guide

Open craft reference for high-craft stylized 3D (non-photorealistic rendering, NPR) in Three.js and WebGL browser games. Engine- and workflow-agnostic: it describes the look, the shader math, the differentiation levers, and the verification checks.

Companion tools in this repository:

- Static lint: [tools/npr_visual_lint.mjs](../tools/npr_visual_lint.mjs)
- Blind A/B critic rubric: [tools/npr-critic-rubric.md](../tools/npr-critic-rubric.md)

Core discipline: prove gray-box gameplay before art passes, change one visual cause at a time, and verify every upgrade with before/after screenshots and real-time frame pacing.

## 1. Default target blend: 75% Wind Waker + 25% Cuphead-in-3D

**75% Wind Waker foundation**
- Hard 2-band cel ramp (one lit tone, one shadow tone) with a crisp terminator.
- Cool cobalt/teal shadow hue shift, never neutral dark gray or black.
- Bold value grouping so the three stacked cliff tiers and the hero silhouettes read at town-builder camera distance.
- Swirling dual-layer turquoise ocean foam, pulsing shoreline foam, and crisp planar VFX (curling wind ribbons, spiral smoke puffs, hard-alpha cutouts instead of soft blurry smoke).
- Characters read through color blocks, rim accents, and cast shadows. Wind Waker itself used no black character outlines; our 25% layer adds selective ink only where it helps.

**25% Cuphead-in-3D craft layer**
- Selective, distance-clamped ink silhouettes on hero characters, the sloop, and interactive buildings only.
- Subtle Ben-Day halftone dots inside shadow bands.
- Warm painterly timber, stone, and sail texture (gouache feel), with backgrounds slightly softer and lower contrast than foreground actors.
- Stepped cartoon timing, squash-and-stretch, and an optional subtle 8 to 12 fps ink boil on hero accents.

**Why this blend:** it is the most readable at third-person town-builder distance, the cheapest on WebGL (comfortably under 120 draw calls at 60 fps on integrated laptops and phones), and it works naturally on procedural or low-poly geometry without dense sculpts or heavy normal maps.

### Modular presets (pick one per game, do not mix all of them)

| Preset | Core traits | Borrow or use when | Watch out |
| --- | --- | --- | --- |
| **Default: Wind Waker + Cuphead-in-3D** | 2-band ramp, cool shadows, selective ink, shadow halftone, dual-scroll foam, stepped motion | Cozy, sunlit, storybook worlds; versatile web default | Flat 2-band shading looks like gray-box art without hue-shifted shadows and value grouping |
| **Guilty Gear Anime 3D** | Custom-edited vertex normals for clean face shadows, 4-channel ILM control texture (R specular intensity, G shadow bias, B specular size, A inner ink lines), vertex-color outline width, strong Fresnel rim, zero interpolation between key poses | Dramatic anime characters, dusk and golden-hour rim separation | Full custom-normal and ILM authoring is labor-intensive on procedural meshes; borrow only Fresnel rim and distance-clamped outline thickness for the default blend |
| **BotW 3-Band** | 3-band ramp (sunlit highlight, warm midtone, cool sky-tinted shadow), Fresnel rim, turquoise-gold distance and height fog | Large open landscapes where 2 bands look too stark | Keep the bands crisp; a soft 3-band ramp drifts back toward smooth shading |
| **Sable Moebius** | Flat color fills, screen-space Sobel lines from depth (silhouettes) and view normals (inner creases), line color matched to the biome instead of pure black | Clean ligne-claire illustration worlds | Full-screen depth and normal passes cost GPU time; skip on Slice 0 until QB-04 frame pacing is verified |

## 2. Terminology (short glossary)

| Term | Meaning | Three.js hook |
| --- | --- | --- |
| Toon ramp / 1D LUT | Tiny 1D texture (2 to 4 texels) that remaps N dot L into discrete bands | `MeshToonMaterial.gradientMap` as a `DataTexture` |
| Shadow hue shift | Tinting shadows toward cool blue, cobalt, or purple instead of darkening toward black | `onBeforeCompile` fragment mix |
| Shadow terminator | Boundary where lit turns to shadow | Crisp step in the ramp; smooth normals |
| Fresnel rim | Light added at grazing view angles | `step(0.42, pow(1.0 - max(dot(N, V), 0.0), 3.0))` |
| Inverted hull | Second mesh drawn with front faces culled and vertices pushed out along normals | `side: THREE.BackSide` plus vertex extrusion |
| Distance-clamped width | Outline width scaled so it stays a near-constant pixel size | Clip-space offset times `gl_Position.w` |
| Ben-Day halftone | Rotated dot grid whose dot size grows in deeper shadow | Screen-space `gl_FragCoord` pattern |
| Ink boil | Small noise wobble stepped at 8 to 12 fps | `floor(uTime * 10.0) / 10.0` |
| Stepped animation | Poses quantized to 12 or 24 fps while camera and movement stay at 60 fps | `Math.floor(t * 12) / 12` on the mixer time |
| Value grouping (60-30-10) | Background muted mid-values, interactive buildings mid contrast, foreground characters highest contrast | Palette constants plus grayscale screenshot check |

## 3. Shader recipes (copy-ready)

All recipes assume vendored Three.js (r150 or newer; `gl_FragColor` output, no CDN). Keep every recipe in `src/world/`. Nothing here belongs in `src/sim/`, `src/data/`, or `src/story/`.

### 3.1 Hard 2-band and 3-band 1D toon ramps

```ts
import * as THREE from "three";

// 2-band Wind Waker ramp: shadow tone 92, lit tone 255.
// 3-band BotW ramp: new Uint8Array([70, 165, 255]).
export function createToonRamp(tones = new Uint8Array([92, 255])): THREE.DataTexture {
  const tex = new THREE.DataTexture(tones, tones.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter; // critical: linear filtering blurs hard bands into mud
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;         // critical: mipmaps average neighboring bands
  tex.needsUpdate = true;
  return tex;
}
```

Share one ramp texture across all toon materials. Dispose it once in the world's dispose path.

### 3.2 Cool cobalt/teal shadow hue shift, warm highlight tint, Fresnel rim, halftone

Neutral gray or black shadows kill stylized 3D: multiplying a color by a gray scalar lowers saturation and value together, so the shadow reads as dirt. Painters shift shadow hue toward the sky (cool) and keep it luminous. Warm sunlight gets a slight warm tint on the lit band.

Page recipe (shadow tint and halftone derived from output luminance, plus stepped Fresnel rim), extended with a warm highlight tint:

```ts
export function createCelMaterial(params: {
  color: THREE.ColorRepresentation;
  gradientMap: THREE.DataTexture;
  shadowTint?: THREE.ColorRepresentation; // default cool cobalt #2b5c8f
  sunTint?: THREE.ColorRepresentation;    // default warm sunlight #fff1cc
  rimColor?: THREE.ColorRepresentation;   // cyan-white #9ef0e8 at noon, warm gold at dusk
  halftoneStrength?: number;              // 0.22 default, 0 when Reduced Visual Effects is on
}): THREE.MeshToonMaterial {
  const mat = new THREE.MeshToonMaterial({ color: params.color, gradientMap: params.gradientMap });
  const uShadowTint = { value: new THREE.Color(params.shadowTint ?? "#2b5c8f") };
  const uSunTint = { value: new THREE.Color(params.sunTint ?? "#fff1cc") };
  const uRimColor = { value: new THREE.Color(params.rimColor ?? "#9ef0e8") };
  const uHalftone = { value: params.halftoneStrength ?? 0.22 };

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uShadowTint, uSunTint, uRimColor, uHalftone });
    shader.fragmentShader =
      "uniform vec3 uShadowTint;\nuniform vec3 uSunTint;\nuniform vec3 uRimColor;\nuniform float uHalftone;\n" +
      shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      [
        "float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));",
        "float inShadow = 1.0 - smoothstep(0.28, 0.45, lum);",
        "gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uShadowTint * 1.45, inShadow * 0.55);",
        "gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uSunTint, (1.0 - inShadow) * 0.12);",
        "if (uHalftone > 0.01 && inShadow > 0.2) {",
        "  vec2 p = gl_FragCoord.xy;",
        "  vec2 rot = vec2(p.x * 0.866 - p.y * 0.5, p.x * 0.5 + p.y * 0.866);",
        "  float dist = length(mod(rot, 6.0) - 3.0);",
        "  float dotMask = 1.0 - step(1.65 * inShadow, dist);",
        "  gl_FragColor.rgb *= mix(1.0, 1.0 - uHalftone, dotMask);",
        "}",
        "vec3 nprN = normalize(vNormal);",
        "vec3 nprV = normalize(vViewPosition);",
        "float fres = step(0.42, pow(1.0 - max(dot(nprN, nprV), 0.0), 3.0));",
        "gl_FragColor.rgb += uRimColor * fres * 0.28;",
        "#include <dithering_fragment>",
      ].join("\n"),
    );
  };
  // Materials with different onBeforeCompile bodies must not share a program cache key.
  mat.customProgramCacheKey = () => "gh-cel-v1";
  return mat;
}
```

Alternative shadow formula from the Page demo, if you write a custom `ShaderMaterial` instead of patching `MeshToonMaterial`:

```glsl
// muddy gray (avoid):  shadowCol = vec3(luma(baseColor) * 0.42);
vec3 shadowCol = baseColor * vec3(0.34, 0.52, 0.78) + vec3(0.05, 0.09, 0.22); // cool cobalt tint
vec3 color = mix(shadowCol, baseColor, band);
```

Lighting fill: keep the ambient or hemisphere ground color tinted (cool sky above, warm sand bounce below). Never use neutral dark gray or black fill such as `0x222222`, `0x333333`, or `0x000000`.

Tone mapping: `ACESFilmicToneMapping` compresses and desaturates bright saturated toon colors. Prefer `THREE.NoToneMapping` for cel scenes, or a stylized LUT, and check the result on the golden-hour hero shot.

Notes for correctness:
- `vNormal` and `vViewPosition` exist in the `MeshToonMaterial` fragment shader only when lighting or normal-dependent chunks are used; `MeshToonMaterial` always includes them. If a compile error mentions either varying, declare it explicitly.
- The halftone uses `gl_FragCoord`, so dot size is in device pixels. Scale the cell size (6.0) by `devicePixelRatio` if dots look too small on 3x phones.

### 3.3 Distance-clamped inverted-hull hero outlines

Use only on hero characters (captain, crew), the sloop, and interactive buildings (including hovered or placed preview buildings). No outlines on distant terrain, cliffs, foliage, or background clutter: full outlines on dense props turn into "line soup".

Clip-space extrusion keeps the line a near-constant pixel width. Vertex color R masks width (thicker outer silhouette, thinner inner parts). Fade past 28 m.

```glsl
// outline.vert (BackSide hull)
uniform vec2 uResolution;   // drawing buffer size in pixels
uniform float uLinePx;      // 1.2 to 2.4 px
uniform float uFadeStart;   // 28.0 m
uniform float uFadeEnd;     // 40.0 m
uniform float uBoilAmp;     // 0.0 when Reduced Visual Effects is on
uniform float uTime;
attribute float outlineMask; // or color.r from vertex colors
varying float vFade;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  float dist = -mvPosition.z;
  vFade = 1.0 - smoothstep(uFadeStart, uFadeEnd, dist);

  vec3 n = normalize(normalMatrix * normal);
  vec4 clipPos = projectionMatrix * mvPosition;
  vec4 clipN = projectionMatrix * vec4(n, 0.0);
  vec2 dir = clipN.xy / max(length(clipN.xy), 1e-5);

  float boil = 0.0;
  if (uBoilAmp > 0.0) {
    float t = floor(uTime * 10.0) / 10.0; // 10 fps stepped wobble
    boil = (fract(sin(dot(position.xy + t, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * uBoilAmp;
  }
  float px = clamp(uLinePx + boil, 1.2, 2.4) * outlineMask * vFade;
  // Multiply by w so the offset survives the perspective divide at any distance.
  clipPos.xy += dir * (px * 2.0 / uResolution) * clipPos.w;
  gl_Position = clipPos;
}
```

```ts
export function addHeroOutline(mesh: THREE.Mesh, ink = "#1b2433"): THREE.Mesh {
  const geo = mesh.geometry; // share geometry; no clone, no extra memory
  if (!geo.getAttribute("outlineMask")) {
    const n = geo.getAttribute("position").count;
    geo.setAttribute("outlineMask", new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  }
  const mat = new THREE.ShaderMaterial({
    vertexShader: OUTLINE_VERT,
    fragmentShader: "varying float vFade; uniform vec3 uInk; void main(){ if (vFade <= 0.001) discard; gl_FragColor = vec4(uInk, 1.0); }",
    uniforms: {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uLinePx: { value: 1.8 },
      uFadeStart: { value: 28 },
      uFadeEnd: { value: 40 },
      uBoilAmp: { value: 0.0 },
      uTime: { value: 0 },
      uInk: { value: new THREE.Color(ink) },
    },
    side: THREE.BackSide,
  });
  const hull = new THREE.Mesh(geo, mat);
  hull.raycast = () => {}; // outlines never steal picking
  mesh.add(hull);          // follows the hero transform for free
  return hull;
}
```

For skinned heroes use the matching skinned outline material or `onBeforeCompile` on `MeshBasicMaterial` with `side: THREE.BackSide`, and keep the skinning chunks.

Budget: each hull is one extra draw call. Typical budget for a focused scene: +6 to +12 draw calls, about 0.4 ms. Merge hero parts into one geometry per character where possible, and never add hulls to instanced foliage.

Ink color: a deep blue-black (`#1b2433`) reads softer and more hand-inked than pure `#000000`.

### 3.4 Ben-Day shadow halftones and optional stepped ink boil

The halftone is already in the 3.2 fragment patch. Keep it subtle: strength 0.15 to 0.25, only inside shadow bands, only on timber buildings, sails, and cliffs. It must never reduce gameplay readability.

Ink boil is optional and only on hero outline accents. Step it at 8 to 12 fps (`floor(uTime * 10.0) / 10.0`), keep amplitude under about 0.4 px, and set `uBoilAmp = 0` and `uHalftone = 0` when the "Reduced Visual Effects" comfort toggle (QB-05) is on. Also respect `prefers-reduced-motion` as the default for that toggle.

### 3.5 Dual-layer counter-scrolling Voronoi ocean, depth gradient, shoreline foam rings

```glsl
// water.frag additions (keep the existing Gerstner/sine vertex swells and tide offset)
uniform float uTime;
uniform vec3 uShallow;  // #2cd4c9 turquoise
uniform vec3 uDeep;     // #0f4c75 cobalt
uniform float uFoam;    // 1.0 normally, 0.6 or lower is fine; never strobes
varying float vDepth;   // 0 shallow to 1 deep, from water depth or distance to shore
varying vec2 vUv;

vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }

// Cellular (Voronoi) edge value: high near cell borders, which reads as stylized foam swirls.
float voronoiEdge(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    float d = length(g + hash2(i + g) - f);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return d2 - d1;
}

void main() {
  vec3 water = mix(uShallow, uDeep, smoothstep(0.0, 1.0, vDepth));

  vec2 uvA = vUv * 6.0 + vec2(-0.030, -0.020) * uTime; // layer A drifts south-west
  vec2 uvB = vUv * 8.5 + vec2( 0.024,  0.018) * uTime; // layer B counter-scrolls north-east
  float a = 1.0 - smoothstep(0.02, 0.10, voronoiEdge(uvA));
  float b = 1.0 - smoothstep(0.02, 0.08, voronoiEdge(uvB));
  float foam = step(0.55, a * b + 0.35 * max(a, b) * step(0.7, a + b)); // hard-edged, graphic
  foam *= smoothstep(0.9, 0.2, vDepth); // foam lives mostly in shallows and mid water

  // Pulsing shoreline foam ring: a hard band near shore that breathes with the swell.
  float pulse = 0.5 + 0.5 * sin(uTime * 2.4);
  float shore = 1.0 - smoothstep(0.04, 0.10 + 0.03 * pulse, vDepth);
  shore = step(0.5, shore);

  vec3 col = mix(water, vec3(0.94, 0.99, 1.0), clamp(foam * uFoam + shore, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}
```

Cost: 0 extra draw calls (one water mesh), about 0.5 ms. Keep the existing tide clock, Tideflat shortcut exposure, caustic shimmer, and Tide Post foam collar working exactly as before. Drive `uTime` from presentation time, not from sim state.

### 3.6 Stepped character animation, squash-and-stretch, 2D expressive eyes

Traditional terms: "on 2s" means one new pose every 2 frames of 24 fps film (12 poses per second); "on 3s" means every 3 frames (8 poses per second). For games, quantize character pose time to 12 fps by default, 24 fps for fast actions, and keep camera, player movement velocity, physics, and water at full 60 fps so controls stay crisp.

```ts
// Presentation only. Never feed stepped time back into src/sim/.
export function steppedTime(tSeconds: number, poseFps = 12): number {
  return Math.floor(tSeconds * poseFps) / poseFps;
}

mixer.update(0);
mixer.setTime(steppedTime(presentationSeconds, 12)); // absolute time avoids drift
```

Squash-and-stretch with preserved volume (use on placement spring, harvest, landing, whistle hop):

```ts
export function squashStretch(obj: THREE.Object3D, s: number): void {
  // s < 1 squashes, s > 1 stretches. Keep s within 0.8 to 1.25 for cozy tone.
  obj.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
}
```

If your game already has a tuned placement spring (for example 0.22 s), layer squash-and-stretch on top of it rather than replacing its timing.

2D texture-swapped expressive eyes (Wind Waker): put eyes, pupils, and brows on a small curved quad just in front of the head, and swap frames from a tiny atlas by changing UV offset. Swap instantly (no crossfade) and hold each expression for at least 2 pose steps so it reads as drawn animation.

```ts
export function setEyeFrame(eyes: THREE.Mesh, frame: number, frames = 4): void {
  const map = (eyes.material as THREE.MeshBasicMaterial).map!;
  map.repeat.set(1 / frames, 1);
  map.offset.set(frame / frames, 0);
}
```

Generate the eye atlas procedurally on a canvas ($0). Eye swaps are cosmetic and must never change sim state or timing.

### 3.7 Value grouping, palette, and atmosphere

- 60-30-10: about 60% background (terrain, cliffs, ocean: muted mid-values, lower contrast), 30% interactive buildings and props (mid contrast, warm painterly timber and stone), 10% foreground actors and signals (highest contrast and saturation).
- Check with screenshots converted to grayscale: the captain, crew, and interactable buildings must separate from the cliffs and beach by value alone.
- Distance and height fog blends toward the sky horizon color of the current time-of-day stop, never flat gray.
- Planar VFX: flat unlit spiral meshes and hard-alpha cutout ribbons for smoke, wind, and wakes.

## 4. Build order

1. Gray-box gameplay and camera locked first.
2. Toon ramp and cel materials on buildings, crew, captain, cliffs, props.
3. Shadow hue shift, warm highlight tint, rim light.
4. Selective hero outlines.
5. Halftone and painterly warmth.
6. Ocean foam layers and shoreline rings.
7. Stepped animation, squash-and-stretch, eye swaps.
8. Comfort toggle wiring, then lint, frame pacing, and blind A/B review.

Change one cause at a time and keep before/after captures from the same camera.

## 5. Performance and compliance budgets

| Check | Requirement |
| --- | --- |
| Real-time frame pacing | 60 fps real-time. Report p50, p95, p99, worst hitch, and longest missed-frame streak with the device named, cold and warm separated. Target: p95 <= 16.6 ms, p99 <= 22.0 ms, no GC hitch > 50 ms across 600 warm frames, under 120 draw calls, and <= 8 pooled PointLights. |
| Comfort controls | One "Reduced Visual Effects" toggle that sets ink boil, halftone, bloom, and shake to zero. No more than 3 flashes in any 1 s window. Ink boil and foam pulses must not strobe. |
| Native resolution | `renderer.setPixelRatio(window.devicePixelRatio)` uncapped (or at least 2x native DPR on Retina). Never clamp DPR to 1.0x or 1.5x to hide shader cost. |
| Post-processing | Avoid full-screen Kuwahara or multi-pass Sobel on Slice 0 until baseline 60 fps is verified. Material-level cel + rim + halftone + selective hulls deliver about 90% of the look at under 1.5 ms GPU. |
| Memory | Outline hulls share geometry with their source mesh. Dispose shared ramps and outline materials in the world's dispose path; restart leak delta stays <= 2. |

Typical GPU cost budget: cel shader under 0.2 ms, rim under 0.1 ms, outlines about 0.4 ms, halftone about 0.3 ms, ocean about 0.5 ms, stepped timing zero GPU cost.

## 6. Review: 200% plastic check and blind A/B

- Zoom into 3 random spots at 200%. Redo anything that looks like plastic, a template, or smooth PBR.
- Run `node tools/npr_visual_lint.mjs <path>` and profile real-time frame pacing.
- Blind A/B: show old and new frames unlabeled, at desktop and phone size, and keep the new version only if it wins clearly. Score with [npr-critic-rubric.md](../tools/npr-critic-rubric.md). Maximum 2 to 3 rounds.

## 7. Anti-patterns (banned for stylized 3D)

- Linear filtering or mipmaps on the toon ramp.
- Neutral gray or black shadows or ambient fill.
- Default `MeshStandardMaterial` / `MeshPhysicalMaterial` left in a cel scene.
- Outlines on everything, or world-space outline extrusion with no distance clamp.
- Smooth 60 fps puppet animation on characters in a cartoon world.
- Soft blurry smoke particles in a graphic world.
- ACES tone mapping crushing saturated colors.
- DPR clamps to buy frame rate.
- Unclamped frame delta after a tab-switch stall, which makes squash springs and motion jump.
