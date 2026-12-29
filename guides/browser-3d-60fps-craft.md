# Low-Cost 60 FPS Browser 3D Craft

Public craft notes for browser and integrated-GPU 3D (WebGL and WebGPU, including Three.js and Babylon.js). The four practices below are adapted from [@maxt3chno on X](https://x.com/maxt3chno/status/2137917203424911518), with Game Art Atlas readability and mobile-performance guardrails added.

Use this when a real-time 3D scene looks like a smooth plastic demo, floats above its floor, or spends its frame budget on lighting and post effects that a phone or laptop iGPU cannot afford. The goal is a grounded, material-honest frame that still holds 60 fps.

Scope: these notes target PBR and realistic browser 3D. They do not override [Stylized NPR 3D](../styles/stylized-npr-3d.md). Cel scenes still ban leftover `MeshStandardMaterial` / `MeshPhysicalMaterial` and still ban ACES tone mapping, which crushes saturated toon colors. Borrow the cheap grounding, contact feedback, and camera restraint from this page, not the PBR surface recipe.

## 1. Break up default flat shaders

Default engine materials ship with one roughness value and no history. That is why untouched PBR reads as a plastic toy.

- Give every hero and environment material roughness variation: a roughness map, packed ORM channel, or procedural breakup. One constant roughness across a mesh is a fail.
- Add micro-scratches, edge wear, and dirt buildup. Wear belongs on exposed edges and contact zones. Dirt belongs in crevices, seams, and lower hems.
- Keep the breakup readable at gameplay scale. Micro-detail that turns into shimmer or pixel mud at the play camera is too small. Prefer broad roughness shifts plus a few crisp edge-wear strokes.
- Do not fake wear by dragging metalness down or multiplying albedo toward gray. That is the plastic failure again, just dirtier.

Guardrail: author or bake the variation once. Do not add a full-screen detail pass, and do not sample several extra noise textures per pixel on mobile if one packed map will do.

## 2. Fake expensive lighting cheaply on iGPUs and the web

Heavy real-time lighting passes are the first thing to drop on integrated GPUs. Fake the grounding instead.

- Bake ambient occlusion into the geometry: vertex AO, or a packed AO map. Contact darkening in corners, under props, and in armor gaps does more for solidity than another dynamic light.
- Light the scene with an HDR environment (IBL) so metals and dielectrics pick up a coherent sky and bounce, instead of a pile of unshadowed fill lights.
- Add grounded contact shadows under actors and props. A cheap blob, projected, or baked contact shadow is enough if its direction matches the key light.
- Prefer one clear key direction. Mixed shadow directions make objects look pasted on.

Guardrail: do not buy this look with screen-space ambient occlusion, many shadow-casting lights, or a high-resolution dynamic shadow cascade on the mobile path. If a baked or vertex solution holds the contact, use it. Keep native device pixel ratio at 2x or higher rather than clamping resolution to hide lighting cost, and cut passes instead.

## 3. Physics-coupled surface feedback

A map looks like a static demo when dust, marks, and debris ignore contact.

- Drive particles, decals, and terrain or surface marks from real physics and contact events: foot plants, landings, slides, impacts, and wheel or prop contact.
- Match the mark to the surface. Dust on dry ground, a scuff on stone, a splash or darker print on wet ground. One generic puff for every contact reads as a template.
- Let marks persist for a while so the space records what happened, then fade or cap them. A floor that never changes, and a floor covered in permanent noise, both fail.
- Spawn feedback on the contact frame, aligned with the hit, the sound, and any camera kick.

Guardrail: pool particles and decals. Cap simultaneous marks and overdraw. On phones, drop particle count and decal lifetime before dropping the contact cue itself. The cue is the read; the density is optional.

## 4. Cinematic camera feel, with readability guardrails

Filmic presentation helps a 3D frame feel authored. It hurts when blur hides the thing the player must track.

- Use filmic or ACES tone mapping by default on PBR and realistic browser 3D, so highlights roll off instead of clipping to flat white. Do not use ACES on stylized NPR 3D.
- Add subtle camera inertia by default: the camera eases toward its target with frame-rate-safe smoothing (`1 - exp(-k * dt)` or a critically damped spring), never a bare fixed lerp. See [Frame-rate-safe smoothing](game-feel-and-visual-feedback.md).
- Keep velocity-based motion blur and depth of field very subtle, optional, or off by default in fast, readability-first games. Aim clarity, telegraph poses, and projectile reads come first.
- If blur is offered, put it behind a setting that can go to zero, and respect reduced-motion preferences.

Guardrail: motion blur and depth of field are fill-rate costs on mobile and iGPU. Leave them off on the low path unless a measured 60 fps budget still has room and the blur does not soften the play target. Camera inertia must stay small enough that the player, threats, and aim point never lag out of view.

## Checklist

- [ ] No hero material uses one flat roughness. Roughness variation, micro-scratches, edge wear, or dirt buildup is visible at gameplay scale.
- [ ] Contact darkening comes from baked vertex AO or an AO map, plus HDR environment lighting, plus grounded contact shadows.
- [ ] The mobile or iGPU path does not depend on SSAO or many dynamic shadow lights.
- [ ] Particles, decals, and surface marks fire from real contact or physics events, and they are pooled and capped.
- [ ] PBR and realistic browser 3D use filmic or ACES tone mapping. Stylized NPR 3D does not.
- [ ] Camera follow uses subtle, frame-rate-safe inertia.
- [ ] Motion blur and depth of field are subtle, optional, or off by default, and can be switched off.
- [ ] The busiest play frame still holds 60 fps on a named integrated-GPU or phone target, measured over time, not from a still.

## Related

- [Stylized NPR 3D](../styles/stylized-npr-3d.md): cel ramps, outlines, and the ACES ban for cartoon 3D.
- [Photoreal and Historical 3D](../styles/photoreal-realistic-3d.md): the UE5 material-wear, contact-shadow, and optics counterpart.
- [Game feel and visual feedback](game-feel-and-visual-feedback.md): camera smoothing, shake settings, and reduced motion.
