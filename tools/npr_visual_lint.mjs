#!/usr/bin/env node
/**
 * npr_visual_lint.mjs: read-only static lint for stylized 3D (NPR / cel-shaded) Three.js games.
 * Gigant Head original. Zero dependencies. See styles/stylized-npr-3d.md.
 *
 * Flags the top AI stylized-3D mistakes:
 *   NPR-01  toon gradientMap ramp without NearestFilter, or without generateMipmaps = false
 *   NPR-02  MeshStandardMaterial / MeshPhysicalMaterial in a stylized cel scene
 *   NPR-03  neutral dark-gray or black AmbientLight, or HemisphereLight ground color
 *   NPR-04  inverted-hull outline extrusion (BackSide) with no distance scaling or clamp
 *   NPR-05  ACESFilmicToneMapping in a stylized scene (warning)
 *   NPR-06  requestAnimationFrame loop using a frame delta with no Math.min / clamp
 *
 * A line carrying "npr-lint-ok: <reason>" (on the line or the line above) is allowed and listed.
 * NPR-02 and NPR-05 only apply when the scanned code looks stylized (MeshToonMaterial,
 * gradientMap, or a cel/toon marker), unless --force-stylized is passed.
 *
 * It reads text only. It cannot judge the rendered image: pair it with the blind A/B
 * rubric in npr-critic-rubric.md and real frame-time captures.
 *
 * Usage: node npr_visual_lint.mjs [PROJECT_DIR_OR_FILE] [--json] [--force-stylized]
 * Exit: 0 pass, 1 findings, 2 bad arguments or unreadable input.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SKIP = new Set([
  'node_modules', '.git', 'dist', 'build', 'coverage', 'vendor', '.next', '.vite', 'playwright-report', 'test-results',
])
const SCAN = /\.(?:[cm]?js|tsx?|glsl|frag|vert)$/
const SUPPRESS = /npr-lint-ok:\s*\S/i
const STYLIZED = /MeshToonMaterial|gradientMap|\btoon\b|\bcel[- ]?shad|inverted[- ]hull/i

function gitFiles(root) {
  try {
    const list = execFileSync('git', ['-C', root, 'ls-files', '-coz', '--exclude-standard'], {
      encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'],
    })
    return list.split('\0').filter(Boolean).map((f) => path.join(root, f))
  } catch {
    return null
  }
}

const wanted = (file) => SCAN.test(file) && existsSync(file) && statSync(file).isFile() && statSync(file).size < 2_000_000

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIP.has(entry.name)) yield* walk(full)
    } else if (wanted(full)) yield full
  }
}

function* projectFiles(root) {
  if (statSync(root).isFile()) {
    if (wanted(root)) yield root
    return
  }
  const tracked = gitFiles(root)
  if (!tracked?.length) return yield* walk(root)
  for (const file of tracked) {
    const parts = path.relative(root, file).split(path.sep)
    if (!parts.some((p) => SKIP.has(p)) && wanted(file)) yield file
  }
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length

/** Blank out comments but keep line structure, so commented code is not flagged. */
function stripComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .split('\n')
    .map((l) => (/^\s*\/\//.test(l) ? '' : l.length > 2000 ? '' : l))
    .join('\n')
}

function suppressed(rawLines, line) {
  const here = rawLines[line - 1] ?? ''
  const above = rawLines[line - 2] ?? ''
  return SUPPRESS.test(here) || (/^\s*(?:\/\/|\*)/.test(above) && SUPPRESS.test(above))
}

/** Parse 0xRRGGBB, 0xRGB, '#rgb', '#rrggbb' into [r, g, b] 0..255, or null. */
function parseColor(tok) {
  if (!tok) return null
  let s = tok.trim().replace(/^['"`]|['"`]$/g, '')
  if (/^0x[0-9a-f]+$/i.test(s)) s = s.slice(2)
  else if (s.startsWith('#')) s = s.slice(1)
  else return null
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(s)) return null
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]
}

const isNeutralDark = (rgb) => rgb && rgb[0] === rgb[1] && rgb[1] === rgb[2] && rgb[0] <= 0x55

/** Split a call's argument list at top-level commas, starting after the opening paren. */
function callArgs(text, openIdx) {
  const args = []
  let depth = 0
  let cur = ''
  for (let i = openIdx + 1; i < text.length; i++) {
    const c = text[i]
    if (c === '(' || c === '[' || c === '{') depth++
    if (c === ')' || c === ']' || c === '}') {
      if (depth === 0) { args.push(cur); return args }
      depth--
    }
    if (c === ',' && depth === 0) { args.push(cur); cur = '' } else cur += c
  }
  return args
}

export function lint(root, { forceStylized = false } = {}) {
  const filesData = []
  for (const file of projectFiles(root)) {
    const raw = readFileSync(file, 'utf8')
    const base = statSync(root).isFile() ? path.dirname(root) : root
    filesData.push({ rel: path.relative(base, file) || path.basename(file), raw, code: stripComments(raw), rawLines: raw.split(/\r?\n/) })
  }
  const stylized = forceStylized || filesData.some((f) => STYLIZED.test(f.code))
  const findings = []
  const allowed = []
  const add = (f, index, rule, severity, why) => {
    const line = lineOf(f.code, index)
    const item = { file: f.rel, line, rule, severity, why, text: (f.rawLines[line - 1] ?? '').trim().slice(0, 140) }
    ;(suppressed(f.rawLines, line) ? allowed : findings).push(item)
  }

  for (const f of filesData) {
    const t = f.code

    // NPR-01: toon ramp filtering.
    if (/gradientMap|MeshToonMaterial/.test(t)) {
      const anchor = t.search(/gradientMap|MeshToonMaterial/)
      const hasNearest = /NearestFilter/.test(t)
      const noMips = /generateMipmaps\s*=\s*false/.test(t)
      if (!hasNearest) add(f, anchor, 'NPR-01', 'error', 'toon gradientMap ramp has no NearestFilter in this file; linear filtering blurs hard cel bands')
      if (!noMips) add(f, anchor, 'NPR-01', 'error', 'toon gradientMap ramp does not set generateMipmaps = false; mipmaps average neighboring bands')
      for (const m of t.matchAll(/gradientMap\s*[:=]\s*([^,;}\n]+)/g)) {
        const rhs = m[1]
        if (/TextureLoader|\.load\(/.test(rhs)) {
          add(f, m.index, 'NPR-01', 'warning', 'gradientMap loaded from an image; image loaders default to linear filtering and mipmaps, set NearestFilter and generateMipmaps = false')
        }
      }
    }

    // NPR-02: unstyled PBR materials in a stylized scene.
    if (stylized) {
      for (const m of t.matchAll(/\b(?:THREE\.)?Mesh(?:Standard|Physical)Material\b/g)) {
        add(f, m.index, 'NPR-02', 'error', 'PBR ' + m[0].replace('THREE.', '') + ' in a stylized cel scene; use the toon/cel material or add "npr-lint-ok: <reason>"')
      }
    }

    // NPR-03: neutral dark ambient or hemisphere ground color.
    for (const m of t.matchAll(/\b(?:THREE\.)?AmbientLight\s*\(/g)) {
      const args = callArgs(t, m.index + m[0].length - 1)
      if (isNeutralDark(parseColor(args[0]))) add(f, m.index, 'NPR-03', 'error', 'neutral dark-gray/black AmbientLight ' + args[0].trim() + '; use a hue-shifted (cool sky or warm bounce) fill')
    }
    for (const m of t.matchAll(/\b(?:THREE\.)?HemisphereLight\s*\(/g)) {
      const args = callArgs(t, m.index + m[0].length - 1)
      if (isNeutralDark(parseColor(args[1]))) add(f, m.index, 'NPR-03', 'error', 'neutral dark-gray/black HemisphereLight ground color ' + args[1].trim() + '; use a warm bounce tint')
      if (isNeutralDark(parseColor(args[0]))) add(f, m.index, 'NPR-03', 'warning', 'neutral dark-gray/black HemisphereLight sky color ' + args[0].trim() + '; use a tinted sky fill')
    }

    // NPR-04: unclamped inverted-hull outline extrusion.
    const outlineContext = /BackSide/.test(t) || /outline|hull/i.test(f.rel)
    if (outlineContext && /outline|hull|extrude|extrusion/i.test(t + ' ' + f.rel)) {
      const movesAlongNormal = /normal|clipN|nClip/i.test(t)
      const clamped = /gl_Position\.w|cameraDistance|distanceTo|uCameraDist|viewDistance|uLinePx|uOutlineWidth|clamp\s*\(|smoothstep\s*\([^)]*dist|-\s*mvPosition\.z|length\s*\(\s*cameraPosition/i.test(t)
      if (movesAlongNormal && !clamped) {
        add(f, Math.max(0, /BackSide|normal/.exec(t)?.index ?? 0), 'NPR-04', 'error', 'inverted-hull outline extrusion has no camera-distance scaling or clamp; distant meshes turn into thick blobs')
      }
    }

    // NPR-05: tone mapping that crushes saturated toon colors.
    if (stylized) {
      for (const m of t.matchAll(/ACESFilmicToneMapping/g)) {
        add(f, m.index, 'NPR-05', 'warning', 'ACESFilmicToneMapping in a stylized scene can crush saturated toon colors; prefer NoToneMapping or a stylized LUT, or suppress with a reason')
      }
    }

    // NPR-06: unclamped frame delta in a requestAnimationFrame loop.
    if (/requestAnimationFrame\s*\(/.test(t)) {
      const deltaUses = [...t.matchAll(/\.getDelta\s*\(\s*\)|\b(?:dt|delta|deltaTime|deltaSeconds|frameDt)\s*=\s*[^;\n]*(?:now|time|timestamp|performance\.now|getDelta)[^;\n]*-|(?:now|time|timestamp)\s*-\s*(?:last|prev|previous)\w*/gi)]
      if (deltaUses.length) {
        const clamped = /Math\.min\s*\(|\bclamp\s*\(|Math\.max\s*\(\s*0[^)]*,\s*Math\.min/.test(t)
        if (!clamped) add(f, deltaUses[0].index, 'NPR-06', 'error', 'animation frame delta in a requestAnimationFrame loop is not clamped with Math.min or clamp; tab-switch stalls cause jumps or tunneling')
      }
    }
  }
  const errors = findings.filter((x) => x.severity === 'error').length
  const warnings = findings.filter((x) => x.severity === 'warning').length
  return { files: filesData.length, stylized, findings, allowed, errors, warnings }
}

function main() {
  const args = process.argv.slice(2)
  const known = new Set(['--json', '--force-stylized', '--help', '-h'])
  const bad = args.filter((a) => a.startsWith('-') && !known.has(a))
  const positional = args.filter((a) => !a.startsWith('-'))
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node npr_visual_lint.mjs [PROJECT_DIR_OR_FILE] [--json] [--force-stylized]')
    process.exit(0)
  }
  if (bad.length || positional.length > 1) {
    console.error('npr_visual_lint: bad arguments. Usage: node npr_visual_lint.mjs [PROJECT_DIR_OR_FILE] [--json] [--force-stylized]')
    process.exit(2)
  }
  const root = path.resolve(positional[0] ?? '.')
  if (!existsSync(root)) {
    console.error('npr_visual_lint: path not found: ' + positional[0])
    process.exit(2)
  }
  let r
  try {
    r = lint(root, { forceStylized: args.includes('--force-stylized') })
  } catch (e) {
    console.error('npr_visual_lint: ' + e.message)
    process.exit(2)
  }
  if (args.includes('--json')) console.log(JSON.stringify(r, null, 2))
  else {
    for (const f of r.findings) console.log(f.file + ':' + f.line + '  [' + f.rule + ' ' + f.severity + '] ' + f.why + (f.text ? '\n    ' + f.text : ''))
    for (const f of r.allowed) console.log('allowed ' + f.file + ':' + f.line + '  [' + f.rule + '] ' + f.text)
    if (!r.stylized) console.log('note: no stylized/toon markers found; NPR-02 and NPR-05 skipped (use --force-stylized to run them)')
    console.log((r.findings.length ? 'FAIL' : 'PASS') + '  ' + r.errors + ' error(s), ' + r.warnings + ' warning(s), ' + r.allowed.length + ' allowed in ' + r.files + ' files')
  }
  process.exit(r.findings.length ? 1 : 0)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
