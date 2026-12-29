# AI Visual, 3D, and Iteration Playbook

Distilled from `@cryptowluha`'s [Opus 5.6 Playbook](https://x.com/cryptowluha/status/2135348319060631932) (Dec 22, 2026), keeping only model-agnostic craft and workflow rules that strengthen our $0 code-first game builds and promo clips.

## 1. Push / Kill / Leave Alone Revision Brief
Never give vague notes like "make visuals better." Every iteration pass splits direction into three explicit buckets and compares old vs. new side-by-side:

```text
Good base. Second version, please.

Push: [one or two specific things to elevate, with concrete visual or feel target]
Kill: [specific clutter, broken props, or redundant UI to remove]
Leave alone: [what already works and must not regress]

Put the old and the new version side by side. If the old one wins anywhere, bring that part back.
```

## 2. 3D Visual Order and 200% Plastic Check
Code-generated 3D scenes fail when lighting, materials, and animation are piled onto a weak layout. Follow this order strictly:

1. Write down 8 specific real-world details that make the place look real (worn paint, puddles, debris, rim light inside smoke, etc.).
2. Build in order: **grey boxes and camera -> light -> materials -> small details**. If a shot is boring in grey boxes, no shader or snow will save it.
3. Review finished stills first before animating anything.
4. Put half the visual budget into one hero object players look at most.
5. Zoom into 3 random spots at 200%. Anything that looks like plastic or a generic template gets redone.

## 3. Fresh-Eyes Defect Pass and Hard Feature Freeze
- **Tester before polish:** Before final polish or long renders, run a fresh reviewer (or a self-playing bot that walks/plays the game on its own) whose only job is to list floating feet, clipping limbs, objects vanishing on cuts, stuck corners, flickering, and slow loads. Builders fix only that list.
- **Hard feature freeze:** Lock the final 10 to 15% of any build sprint to zero new features. Bugs, frame pacing, and smoothness only.
- **Always keep a playable copy:** Save a recoverable version before every major change, and end every pass with controls plus the 3 weakest remaining spots.

## 4. Shared Timing and AI Blind Spots
- **One timing source:** Picture and sound read from the same timing data so footsteps, hits, and cuts land directly on the beat.
- **Avoid realistic close-up human faces:** Use stylized characters, silhouettes, props, toys, or expressive eyes and eyelids instead.
- **Write our own copy:** Never ask the builder to invent headlines, taglines, or jokes. Supply exact text or use `[TEXT]` placeholders.
- **Show, do not over-explain:** A single reference screenshot, palette image, or short phone video of real motion beats a paragraph of adjectives.

## 5. Bonus: $0 Code-Only 12-Second Promo Spot (giganthead.com / X)
For crisp 1080p 60fps showcase teasers without paid video models:

```text
Make a 12-second motion spot for [GAME NAME]. 1920x1080, 60 fps, code only, export an MP4.

The one thing people should remember: [CORE HOOK].
Four shots, three seconds each. No plain cuts: an object from one shot turns into the next shot.
Colors: [2-3 HEX CODES]. One font: [FONT NAME], very big.
Movement: quick start, soft landing, 15 to 20 frames per move. Heavy things squash slightly when they land.
Every line of text stands still for at least one full second.
Text, word for word: [EXACT LINES].

First show me four stills, one per shot. Wait for my OK, then animate.
When it is done, pull 12 frames from the video and fix the two weakest.
```

## 6. AAA Rendering Upgrade Pass (When Aiming for AAA Visuals)
Source: `@Voxyz_ai` ([X post](https://x.com/Voxyz_ai/status/2136258124826706415), Dec 25, 2026).

**When to use:** Only for 3D / WebGL showcase games or PC/console flagships specifically targeting AAA-grade visual fidelity, and only **after** gray-box gameplay, camera, and 60 fps real-time frame pacing are working. Skip for stylized flat, pixel, or cel-shaded games where PBR, bloom, or motion blur would fight the art direction.

**Paste-ready prompt:**

```text
Upgrade the entire rendering pipeline to AAA standards. Implement HDRI-based image lighting, physically based materials with normal and roughness maps, realistic contact shadows, atmospheric depth, physically accurate reflections, cinematic tone mapping, subtle bloom, temporal anti-aliasing, velocity-based motion blur, and any other relevant post processing techniques.
Apply these consistently across every object in the scene. Preserve gameplay and optimise for real-time performance.

Take screenshots from the same spot before and after, compare them, and keep going until the difference is obvious on a phone.
```

**Guardrails for this pass:**
- Keep 60 fps real-time frame pacing intact; drop or scale expensive effects before letting frame time slip.
- Keep bloom and velocity-based motion blur toggleable or zero-able under accessibility/comfort controls.
- Watch for over-eager reflections (such as soaking an entire dry street into a mirror) and verify same-angle before/after screenshots at phone size.

## 7. 3D Character Sourcing, Licensing, and Storefront Disclosure
Before an image-to-3D tool or a free character database enters a commercial build, check the license territory, redistribution limits, and storefront AI disclosure. Full sourcing rules live in [Photoreal & Historical 3D](../styles/photoreal-realistic-3d.md), section 7.

- **Zero-disclosure heroes:** Photoreal face and body generators such as MetaHuman Creator, plus hand-authored or scanned modular armor and PBR scans (for example Epic's free Paragon characters and Quixel Megascans on Fab, without using the Paragon trademark in marketing), do not by themselves require a Pre-Generated AI disclosure.
- **Territory traps:** The Tencent Hunyuan3D 2.0 and 2.1 Community Licenses exclude the European Union, the United Kingdom, and South Korea, and the 2.1 terms extend that limit to Outputs. Prefer MIT-licensed alternatives such as Microsoft TRELLIS.2 or TripoSG, and only as rigid prop or armor sculpt bases that are retopologized and re-textured with scanned PBR maps.
- **Rigged databases:** OpenGame GCD ([https://opengame.io/gcd](https://opengame.io/gcd), MCP [https://characters.opengame.io/mcp](https://characters.opengame.io/mcp)) is useful for prototypes and crowds. Decimate raw 150k to 200k triangle characters to about 35k to 55k at LOD0 and 6k or fewer at LOD2 and LOD3, grade albedo to the scene, keep AI-generated files in a dedicated folder, and expect Steam Pre-Generated AI Content Disclosure if they ship. Do not redistribute the raw character files as an asset pack.
