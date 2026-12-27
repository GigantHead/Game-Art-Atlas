#!/usr/bin/env node
/**
 * canvas2d_visual_lint.mjs: read-only static lint for 2D HTML5 Canvas games.
 * Gigant Head original. Zero dependencies. See styles/handcrafted-2d-canvas.md.
 *
 * Flags six common 2D Canvas AI-slop and professional-craft regressions:
 *   C2D-01  (error)   DPR clamped below 2 (e.g. Math.min(1.5, devicePixelRatio) or clamp(..., 1.5))
 *   C2D-02  (error)   Heavy ctx.shadowBlur (>= 16) instead of offscreen quarter-res warm bloom
 *   C2D-03  (error)   Harsh neon cyan/magenta glow colors (#55ffef, #3affdf, #00ffff, #ff00ff, etc.)
 *   C2D-04  (error)   Default system font fallbacks (Georgia, Times New Roman, bare Arial/serif/sans-serif)
 *   C2D-05  (warning) Uncached gradient/pattern creation inside a for/while loop
 *   C2D-06  (warning) Un-clamped devicePixelRatio canvas resize, or project missing imageSmoothingEnabled
 *
 * Inline suppression: put "c2d-lint-ok: <RULE>" (for example "// c2d-lint-ok: C2D-02 static bake")
 * on the flagged line or the line immediately above it.
 *
 * Usage: node canvas2d_visual_lint.mjs <PROJECT_DIR_OR_FILE> [--json] [--strict] [--help]
 * Exit codes: 0 pass (no errors, or no warnings under --strict), 1 findings, 2 bad arguments.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', 'coverage', 'vendor',
  '.next', '.vite', 'playwright-report', 'test-results', 'env',
])
const SKIP_FILE = /(?:\.test\.|\.spec\.|^verify-|^profile-|\.min\.)/i
const CODE_EXT = /\.(?:[cm]?js|tsx?)$/i
const STYLE_EXT = /\.(?:css|html?)$/i

const NEON_HEX = /#(?:55ffef|3affdf|59efd6|00ffff|00f5ff|ff00ff|39ff14)\b|#(?:0ff|f0f)(?![0-9a-f])/i
const SYSTEM_FONT_EXPLICIT = /\b(?:Georgia|Times New Roman|Comic Sans MS)\b/i
const BARE_FONT_CANVAS = /\.font\s*=\s*['"\x60][^'"\x60]*\b\d+px\s+(?:Arial|Helvetica|sans-serif|serif|monospace)\s*['"\x60]/i

function usage() {
  return [
    'Usage: node canvas2d_visual_lint.mjs <PROJECT_DIR_OR_FILE> [--json] [--strict] [--help]',
    '',
    'Options:',
    '  --json     Print machine-readable JSON output',
    '  --strict   Treat warnings (C2D-05, C2D-06) as failures (exit 1)',
    '  --help     Show this help message and exit 0',
    '',
    'Exit codes:',
    '  0  Pass (no errors; under --strict, no errors or warnings)',
    '  1  Findings detected',
    '  2  Bad arguments or unreadable path',
  ].join('\n')
}

function parseArgs(argv) {
  let target = null
  let json = false
  let strict = false
  let help = false

  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') help = true
    else if (arg === '--json') json = true
    else if (arg === '--strict') strict = true
    else if (arg.startsWith('-')) return { error: 'Unknown flag: ' + arg }
    else if (target === null) target = arg
    else return { error: 'Unexpected extra argument: ' + arg }
  }

  if (help) return { help: true }
  if (!target) return { error: 'Missing required <PROJECT_DIR_OR_FILE> argument.' }
  return { target, json, strict, help: false }
}

function collectFiles(targetPath) {
  const st = statSync(targetPath)
  if (st.isFile()) return [targetPath]
  const out = []
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name))
      } else if (entry.isFile()) {
        if (SKIP_FILE.test(entry.name)) continue
        if (CODE_EXT.test(entry.name) || STYLE_EXT.test(entry.name)) {
          out.push(path.join(dir, entry.name))
        }
      }
    }
  }
  walk(targetPath)
  return out.sort()
}

function isSuppressed(lines, idx, ruleId) {
  const re = new RegExp('c2d-lint-ok:\\s*(?:' + ruleId + '|all)\\b', 'i')
  if (re.test(lines[idx] || '')) return true
  if (idx > 0 && re.test(lines[idx - 1] || '')) return true
  return false
}

function isCommentLine(line) {
  const trimmed = line.trim()
  return trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')
}

function detectLowDprCap(raw) {
  if (!/devicePixelRatio/.test(raw)) return null

  // 1. Math.min(1.5, window.devicePixelRatio || 1) or Math.min(devicePixelRatio || 1, 1.5)
  const minRe = /Math\.min\s*\(([^;]+)\)/g
  for (const m of raw.matchAll(minRe)) {
    const inner = m[1]
    if (!/devicePixelRatio/.test(inner)) continue
    if (/Math\.max\s*\([^)]*devicePixelRatio/.test(inner)) continue
    const cleaned = inner.replace(/(?:window\.)?devicePixelRatio\s*\|\|\s*1\b/g, 'DPR')
    const parts = cleaned.split(',')
    for (const part of parts) {
      const numMatch = part.trim().match(/^(\d+(?:\.\d+)?)$/)
      if (numMatch) {
        const cap = Number(numMatch[1])
        if (cap > 0 && cap < 2) return cap
      }
    }
  }

  // 2. clamp(...devicePixelRatio..., min, 1.5)
  const clampMatch = raw.match(/clamp\s*\(.*devicePixelRatio.*,\s*\d+(?:\.\d+)?\s*,\s*(\d+(?:\.\d+)?)\s*\)/)
  if (clampMatch) {
    const cap = Number(clampMatch[1])
    if (cap > 0 && cap < 2) return cap
  }

  return null
}

function checkCodeFile(filePath, relPath, text, findings, suppressed, stats) {
  const lines = text.split(/\r?\n/)
  if (/getContext\s*\(\s*['"\x60]2d['"\x60]/.test(text)) stats.hasCanvas2D = true
  if (/imageSmoothingEnabled/.test(text)) stats.hasImageSmoothing = true

  const loopBraceStack = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const lineNum = i + 1
    const trimmed = raw.trim()

    if (isCommentLine(raw)) continue

    const isLoopHeader = /\b(?:for|while)\s*\(/.test(raw)
    const opens = (raw.match(/\{/g) || []).length
    const closes = (raw.match(/\}/g) || []).length
    const inBlockLoop = loopBraceStack.length > 0
    const isSingleLineLoop = isLoopHeader && opens === 0

    const record = (rule, severity, message) => {
      if (isSuppressed(lines, i, rule)) {
        suppressed.push({ rule, file: relPath, line: lineNum, excerpt: trimmed.slice(0, 120) })
      } else {
        findings.push({ rule, severity, file: relPath, line: lineNum, message, excerpt: trimmed.slice(0, 120) })
      }
    }

    // C2D-01: DPR clamped below 2
    const lowCap = detectLowDprCap(raw)
    if (lowCap !== null) {
      record('C2D-01', 'error', 'DPR clamped to ' + lowCap + 'x (< 2.0x). Raise cap to at least 2.0x for Retina clarity.')
    }

    // C2D-02: Heavy ctx.shadowBlur (>= 16)
    const sbMatch = raw.match(/\.shadowBlur\s*=\s*(\d+(?:\.\d+)?)/)
    if (sbMatch) {
      const val = Number(sbMatch[1])
      if (val >= 16) {
        record('C2D-02', 'error', 'Heavy ctx.shadowBlur=' + val + ' (>= 16). Replace with a quarter-res offscreen warm bloom buffer.')
      }
    }

    // C2D-03: Harsh neon cyan / magenta colors
    const neonMatch = raw.match(NEON_HEX)
    if (neonMatch) {
      record('C2D-03', 'error', 'Harsh neon color ' + neonMatch[0] + ' detected. Use the bounded studio palette or suppress with c2d-lint-ok: C2D-03.')
    }

    // C2D-04: Default system fonts in canvas ctx.font
    if (/\.font\s*=/.test(raw)) {
      if (SYSTEM_FONT_EXPLICIT.test(raw) || BARE_FONT_CANVAS.test(raw)) {
        record('C2D-04', 'error', 'Default system font in canvas ctx.font. Bundle and use an open-licensed display font.')
      }
    }

    // C2D-05: Uncached gradient or pattern creation inside a loop
    if ((inBlockLoop || isSingleLineLoop) && /create(?:LinearGradient|RadialGradient|Pattern)\s*\(/.test(raw)) {
      record('C2D-05', 'warning', 'Gradient or pattern allocated inside a loop. Pre-bake or cache outside the hot render loop.')
    }

    // C2D-06: Un-clamped canvas backing-store resize using devicePixelRatio
    if (/\.(?:width|height)\s*=[^;]*devicePixelRatio/.test(raw)) {
      if (!/Math\.min|clamp\s*\(/.test(raw)) {
        record('C2D-06', 'warning', 'Canvas backing dimension multiplied by raw devicePixelRatio with no upper clamp.')
      }
    }

    // Update brace stack for loops
    if (isLoopHeader && opens > closes) {
      loopBraceStack.push(opens - closes)
    } else if (loopBraceStack.length > 0) {
      const top = loopBraceStack.length - 1
      loopBraceStack[top] += opens - closes
      while (loopBraceStack.length > 0 && loopBraceStack[loopBraceStack.length - 1] <= 0) {
        loopBraceStack.pop()
      }
    }
  }
}

function checkStyleFile(filePath, relPath, text, findings, suppressed) {
  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const lineNum = i + 1
    const trimmed = raw.trim()
    if (isCommentLine(raw)) continue

    const record = (rule, severity, message) => {
      if (isSuppressed(lines, i, rule)) {
        suppressed.push({ rule, file: relPath, line: lineNum, excerpt: trimmed.slice(0, 120) })
      } else {
        findings.push({ rule, severity, file: relPath, line: lineNum, message, excerpt: trimmed.slice(0, 120) })
      }
    }

    // C2D-03 in CSS/HTML
    const neonMatch = raw.match(NEON_HEX)
    if (neonMatch) {
      record('C2D-03', 'error', 'Harsh neon color ' + neonMatch[0] + ' in stylesheet/markup. Keep within bounded studio palette.')
    }

    // C2D-04 in CSS font declarations
    if (/(?:font-family|--serif|--fired|--display|--heading)\s*:/.test(raw) && SYSTEM_FONT_EXPLICIT.test(raw)) {
      record('C2D-04', 'error', 'Default system serif/font (Georgia / Times New Roman) in CSS font token or rule. Bundle a display WOFF2.')
    }
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(usage())
    process.exit(0)
  }
  if (args.error) {
    console.error('Error: ' + args.error + '\n\n' + usage())
    process.exit(2)
  }

  const resolved = path.resolve(args.target)
  if (!existsSync(resolved)) {
    console.error('Error: path not found: ' + args.target)
    process.exit(2)
  }

  let files
  try {
    files = collectFiles(resolved)
  } catch (err) {
    console.error('Error: could not read ' + args.target + ': ' + err.message)
    process.exit(2)
  }

  const baseDir = statSync(resolved).isDirectory() ? resolved : path.dirname(resolved)
  const findings = []
  const suppressed = []
  const stats = { hasCanvas2D: false, hasImageSmoothing: false }

  for (const f of files) {
    const rel = path.relative(baseDir, f) || path.basename(f)
    const text = readFileSync(f, 'utf8')
    if (CODE_EXT.test(f)) checkCodeFile(f, rel, text, findings, suppressed, stats)
    else if (STYLE_EXT.test(f)) checkStyleFile(f, rel, text, findings, suppressed)
  }

  if (stats.hasCanvas2D && !stats.hasImageSmoothing) {
    findings.push({
      rule: 'C2D-06',
      severity: 'warning',
      file: '(project)',
      line: 0,
      message: 'No explicit ctx.imageSmoothingEnabled setting found in 2D Canvas files. Set it intentionally for crisp sprite scaling.',
      excerpt: '',
    })
  }

  const errors = findings.filter(f => f.severity === 'error').length
  const warnings = findings.filter(f => f.severity === 'warning').length
  const failed = errors > 0 || (args.strict && warnings > 0)

  if (args.json) {
    console.log(JSON.stringify({
      target: args.target,
      filesScanned: files.length,
      errors,
      warnings,
      suppressed: suppressed.length,
      strict: args.strict,
      passed: !failed,
      findings,
      suppressedItems: suppressed,
    }, null, 2))
  } else {
    console.log('canvas2d_visual_lint: scanned ' + files.length + ' file(s) in ' + args.target)
    console.log('Summary: ' + errors + ' error(s), ' + warnings + ' warning(s), ' + suppressed.length + ' suppressed')
    for (const f of findings) {
      const loc = f.line > 0 ? f.file + ':' + f.line : f.file
      console.log('  [' + f.severity.toUpperCase() + '] ' + f.rule + ' ' + loc + ': ' + f.message)
      if (f.excerpt) console.log('    > ' + f.excerpt)
    }
    if (suppressed.length > 0) {
      console.log('Suppressed:')
      for (const s of suppressed) {
        console.log('  [OK] ' + s.rule + ' ' + s.file + ':' + s.line)
      }
    }
  }

  process.exit(failed ? 1 : 0)
}

main()
