// The deterministic layer of the rule "solutions never have comments": the explanation lives
// in the lesson's narration and in each step's README, never in the project's code.
// It covers HTML, CSS and JS under junior/, mid/ and senior/.
//
//   node tools/strip-comments.mjs [root]           removes the comments, in place
//   node tools/strip-comments.mjs --check [root]   exits 1 and lists the files that have comments
//
// As a module: verify.mjs, the agentic-workflow plugin's hook and video-lab use
// hasComments() / commentedFiles(), so the rule is enforced by tools, not by memory.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const LEVELS = ['junior', 'mid', 'senior']
const SKIP = new Set(['node_modules', 'dist', '.vite'])

const MARK = '\u0000' // where a comment was

function stripBlock(text, open, close) {
  let out = ''
  let i = 0
  let quote = null
  while (i < text.length) {
    const c = text[i]
    if (quote) {
      out += c
      if (c === '\\') { out += text[i + 1] ?? ''; i += 2; continue }
      if (c === quote) quote = null
      i++
      continue
    }
    if (open !== '<!--' && (c === '"' || c === "'")) { quote = c; out += c; i++; continue }
    if (text.startsWith(open, i)) {
      const end = text.indexOf(close, i + open.length)
      i = end === -1 ? text.length : end + close.length
      out += MARK
      continue
    }
    out += c
    i++
  }
  return out
}

function stripJs(text) {
  let out = ''
  let i = 0
  let quote = null // ' " `
  let prevSignificant = ''
  while (i < text.length) {
    const c = text[i]
    const next = text[i + 1]
    if (quote) {
      out += c
      if (c === '\\') { out += next ?? ''; i += 2; continue }
      if (c === quote) quote = null
      i++
      continue
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; out += c; i++; prevSignificant = c; continue }
    if (c === '/' && next === '/') { while (i < text.length && text[i] !== '\n') i++; out += MARK; continue }
    if (c === '/' && next === '*') { const end = text.indexOf('*/', i + 2); i = end === -1 ? text.length : end + 2; out += MARK; continue }
    if (c === '/' && /[(,=:[!&|?{};]|^$/.test(prevSignificant)) {
      // A regex literal: copy it untouched.
      let j = i + 1
      let inClass = false
      while (j < text.length) {
        if (text[j] === '\\') { j += 2; continue }
        if (text[j] === '[') inClass = true
        else if (text[j] === ']') inClass = false
        else if (text[j] === '/' && !inClass) break
        else if (text[j] === '\n') break
        j++
      }
      out += text.slice(i, j + 1)
      i = j + 1
      prevSignificant = '/'
      continue
    }
    out += c
    if (!/\s/.test(c)) prevSignificant = c
    i++
  }
  return out
}

/**
 * A line that only had a comment goes away (no empty line left behind); a comment at the end
 * of a code line leaves the code. Runs of blank lines collapse to one.
 */
function tidy(original, stripped) {
  const out = []
  for (const raw of stripped.split('\n')) {
    const hadComment = raw.includes(MARK)
    const line = raw.replaceAll(MARK, '').replace(/[ \t]+$/, '')
    if (hadComment && line.trim() === '') continue
    if (line === '' && (out.length === 0 || out[out.length - 1] === '')) continue
    out.push(line)
  }
  while (out.length && out[out.length - 1] === '') out.pop()
  // A blank line right after an opening brace or before a closing one is noise.
  const result = out.filter((l, k) => !(l === '' && (/[{(\[]\s*$/.test(out[k - 1] || '') || /^\s*[}\])]/.test(out[k + 1] || ''))))
  return result.join('\n') + (original.endsWith('\n') ? '\n' : '')
}

/** The text with comments marked, or null when the file is not HTML, CSS or JS. */
export function strip(file, text) {
  const ext = extname(file)
  if (ext === '.css') return stripBlock(text, '/*', '*/')
  if (ext === '.html') {
    // Comments in HTML, and in its inline <style>/<script>.
    let out = stripBlock(text, '<!--', '-->')
    out = out.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/gi, (_, a, css, b) => a + stripBlock(css, '/*', '*/') + b)
    out = out.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/gi, (_, a, js, b) => a + stripJs(js) + b)
    return out
  }
  if (ext === '.js' || ext === '.mjs') return stripJs(text)
  return null
}

/** The file's content without comments (same text when it has none). */
export function withoutComments(file, text) {
  const stripped = strip(file, text)
  return stripped !== null && stripped.includes(MARK) ? tidy(text, stripped) : text
}

export function hasComments(file, text) {
  return withoutComments(file, text) !== text
}

function* projectFiles(root) {
  function* walk(dir) {
    let names = []
    try { names = readdirSync(dir) } catch (error) { if (error.code === 'ENOENT') return; throw error }
    for (const name of names) {
      if (SKIP.has(name)) continue
      const path = join(dir, name)
      if (statSync(path).isDirectory()) yield* walk(path)
      else if (strip(path, '') !== null) yield path
    }
  }
  for (const level of LEVELS) yield* walk(join(root, level))
}

/** Project files under root that have comments. */
export function commentedFiles(root) {
  return [...projectFiles(root)].filter((path) => hasComments(path, readFileSync(path, 'utf8')))
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check')
  const root = process.argv.slice(2).find((a) => !a.startsWith('--')) || process.cwd()
  const found = commentedFiles(root)
  if (check) {
    if (found.length) {
      console.error(`Comments found (solutions never have comments):\n${found.map((f) => `  ${f}`).join('\n')}`)
      process.exit(1)
    }
  } else {
    for (const path of found) writeFileSync(path, withoutComments(path, readFileSync(path, 'utf8')))
    if (process.env.VERBOSE) console.log(`${found.length} files without comments`)
  }
}
