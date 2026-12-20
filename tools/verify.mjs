// Verifies a project solution, the way the solve-project skill requires.
//
//   npm run verify            → the current files
//   npm run verify:commits    → every commit of the history, one by one
//
// For each level folder (junior/, mid/, senior/) it serves the page (Senior: Vite build),
// opens it at 360/800/1100/1440 px and checks: no console errors, no horizontal overflow,
// and axe WCAG 2 A/AA + 2.1 AA with 0 violations. Screenshots go to .verify/<step>/.
// It also fails when a level's code has comments (strip-comments.mjs): solutions never have them.
// Exits with code 1 if anything fails.

import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, relative } from 'node:path'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { commentedFiles } from './strip-comments.mjs'

const ROOT = new URL('..', import.meta.url).pathname
const OUT = join(ROOT, '.verify')
const LEVELS = ['junior', 'mid', 'senior']
const WIDTHS = [360, 800, 1100, 1440]
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' }

function serve(dir) {
  const server = createServer(async (req, res) => {
    const path = normalize(join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname)))
    const file = path.endsWith('/') ? join(path, 'index.html') : path
    try {
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' })
      res.end(await readFile(file))
    } catch {
      res.writeHead(404).end()
    }
  }).listen(0)
  return { url: `http://localhost:${server.address().port}/`, close: () => server.close() }
}

/** The folder to serve for a level, building it with Vite when it has a build script. */
function levelRoot(base, level) {
  const dir = join(base, level)
  const pkgPath = join(dir, 'package.json')
  if (!existsSync(pkgPath)) return dir
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  if (!pkg.scripts?.build) return dir
  const ownModules = join(ROOT, level, 'node_modules')
  if (!existsSync(join(dir, 'node_modules'))) {
    if (!existsSync(ownModules)) execFileSync('npm', ['install', '--silent', '--no-audit', '--no-fund'], { cwd: join(ROOT, level), stdio: 'inherit' })
    if (dir !== join(ROOT, level)) symlinkSync(ownModules, join(dir, 'node_modules'))
  }
  execFileSync('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: dir, stdio: 'inherit' })
  return join(dir, 'dist')
}

async function checkLevel(browser, base, level, label) {
  const server = serve(levelRoot(base, level))
  const problems = []
  mkdirSync(join(OUT, label), { recursive: true })
  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', locale: 'es-MX' })
    const page = await context.newPage()
    const errors = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(server.url, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) problems.push(`${width}px: horizontal overflow`)
    errors.forEach((e) => problems.push(`${width}px: console error: ${e.slice(0, 120)}`))
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    violations.forEach((v) => problems.push(`${width}px: axe ${v.id} (${v.impact}) on ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`))
    await page.screenshot({ path: join(OUT, label, `${level}-${width}.png`), fullPage: true })
    await context.close()
  }
  server.close()
  return problems
}

async function verify(base, label) {
  const levels = LEVELS.filter((level) => existsSync(join(base, level, 'index.html')))
  if (!levels.length) return { label, results: [] }
  const browser = await chromium.launch()
  const results = []
  const comments = commentedFiles(base)
  for (const level of levels) {
    const problems = comments
      .filter((path) => path.startsWith(join(base, level) + '/'))
      .map((path) => `comments in ${relative(base, path)} (solutions never have comments; run npm run strip:comments)`)
    problems.push(...await checkLevel(browser, base, level, label))
    results.push({ level, problems })
  }
  await browser.close()
  return { label, results }
}

function report({ label, results }) {
  let ok = true
  for (const { level, problems } of results) {
    console.log(`${problems.length ? '✗' : '✓'} ${label} ${level}${problems.length ? '' : ': OK'}`)
    problems.forEach((p) => console.log(`    ${p}`))
    ok &&= problems.length === 0
  }
  return ok
}

rmSync(OUT, { recursive: true, force: true })
let ok = true
if (process.argv.includes('--all-commits')) {
  const commits = execFileSync('git', ['rev-list', '--reverse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n')
  // The first commit is the project's original package: not our code, so it isn't checked.
  console.log(`— 01 (paquete original del proyecto, no se verifica)`)
  for (const [index, commit] of commits.entries()) {
    if (index === 0) continue
    const title = execFileSync('git', ['log', '-1', '--format=%s', commit], { cwd: ROOT, encoding: 'utf8' }).trim()
    const dir = join(OUT, '.checkout')
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    execFileSync('sh', ['-c', `git archive ${commit} | tar -x -C "${dir}"`], { cwd: ROOT })
    const label = `${String(index + 1).padStart(2, '0')}`
    console.log(`— ${label} ${title}`)
    ok = report(await verify(dir, label)) && ok
  }
  rmSync(join(OUT, '.checkout'), { recursive: true, force: true })
} else {
  ok = report(await verify(ROOT, 'current'))
}
console.log(ok ? '\nTodo en orden.' : '\nHay problemas: revisa la lista.')
process.exit(ok ? 0 : 1)
