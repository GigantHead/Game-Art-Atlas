# Blind A/B Stylized 3D Critic Rubric

Paste-ready review sheet for stylized 3D (NPR) visual passes (such as a 75% Wind Waker + 25% Cuphead-in-3D cel-shaded upgrade). Reference guide: [styles/stylized-npr-3d.md](../styles/stylized-npr-3d.md).

## Setup

1. Capture **before** and **after** from the same camera, seed, time of day, and viewport. Include at least: golden-hour hero camera, default gameplay camera, and a phone-size viewport (for example 390x844).
2. Have someone else (or a script) label the pair **A** and **B** in random order. The critic must not know which is new.
3. Label every image honestly (*playable build*, *scripted capture*, or *offline render*).
4. Run `node tools/npr_visual_lint.mjs <path>` and profile 60 fps frame pacing first, then attach the output. Screenshots never prove frame pacing (QB-10).
5. Score A and B separately, then reveal the labels. Ask twice with the order swapped; if the two answers disagree, call it a tie.

## Scorecard

Score each criterion 0 to 3 for A and for B: 0 = broken, 1 = weak, 2 = good, 3 = excellent.

| # | Criterion | What to look for | A | B |
| --- | --- | --- | --- | --- |
| 1 | Shadow hue | Shadows are cool cobalt/teal and luminous, not neutral gray, muddy, or black | | |
| 2 | Cel terminator crispness | Lit-to-shadow boundary is a clean hard edge with clear band shapes; no blurred or gradient-looking bands | | |
| 3 | Outline readability at phone size | Hero characters, sloop, and interactive buildings have clean ink silhouettes; no thick blobs at distance, no line soup on background clutter | | |
| 4 | Value hierarchy (60-30-10) | In grayscale, foreground actors and interactables separate from buildings, and buildings separate from terrain and ocean | | |
| 5 | Ocean foam layering | Two visible foam layers moving in different directions, turquoise-to-cobalt depth gradient, pulsing shoreline foam rings, hard graphic edges | | |
| 6 | Painterly warmth | Timber, stone, and sails feel hand-painted and warm; backgrounds slightly softer than foreground actors | | |
| 7 | Motion charm | Character poses step at about 12 to 24 fps while camera and movement stay smooth; squash-and-stretch on placement and harvest; eye swaps read clearly (judge from video, not stills) | | |
| 8 | Zero muddy-plastic spots | 200% zoom on 3 random spots shows no plastic highlights, smooth PBR sheen, or templated look | | |
| 9 | Comfort and readability | Gameplay signals, badges, and route previews are at least as readable as before; Reduced Visual Effects removes halftone, ink boil, bloom, and shake | | |
| | **Total (max 27)** | | | |

## Defect list (report at most 5, worst first)

For each defect: image label, viewport, location in frame, criterion number, what is wrong, and the smallest fix.

1.
2.
3.
4.
5.

Common defects to check: gray or black shadows, blurred cel bands, outlines on cliffs or foliage, outlines thicker than 2.4 px or blobby far away, halftone so strong it looks noisy, foam that looks like soft noise instead of graphic shapes, stepped camera or stepped player movement, plastic specular highlights, ACES-washed colors, blurry rendering from a pixel-ratio clamp.

## Decision rule

- **Upgrade wins:** after reveal, the new version scores higher in both order swaps, loses no criterion against the old version, and all performance and compliance checks pass (QB-04 frame pacing, <= 120 draw calls, QB-05 comfort toggle, QB-13 native resolution).
- **Tie or mixed:** keep the old version for any piece where it still wins, and change one cause at a time in the next round.
- **Upgrade loses:** revert to the recoverable tagged build and report the top defects.
- Maximum 2 to 3 rounds.

## Critic reply format

```
Round: <n>
Scores: A <total>/27, B <total>/27 (swap repeat: A <total>, B <total>)
Reveal: A = <before|after>, B = <before|after>
Winner: <before|after|tie>
Criteria where the old version still wins: <list or none>
Top defects (max 5): <list>
Static checks: npr_visual_lint <PASS|FAIL>, native_res_lint <PASS|FAIL>, frame_times <summary with device>
Next single change: <one cause>
```
