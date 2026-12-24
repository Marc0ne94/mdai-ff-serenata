// Checks how the code is arranged, and that the scores are sung as they are written:
// node tools/check.mjs
// The tests cannot read a file, so the rules about files are here. It answers with every
// rule that is broken; or, when none is, with how many files are in order.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const hooks = path.join(root, 'hooks')
const walk = dir => readdirSync(dir).flatMap(name => {
  const full = path.join(dir, name)
  return statSync(full).isDirectory() ? walk(full) : /\.tsx?$/.test(name) ? [path.relative(hooks, full)] : []
})
const files = walk(hooks)
const text = Object.fromEntries(files.map(file => [file, readFileSync(path.join(hooks, file), 'utf8')]))
const broken = []
const say = (rule, what) => broken.push(`${rule}: ${what}`)

// ---------- imports ----------

// The layers, each made of the ones before it: the contract; what draws, and the songs'
// timings; the engine of the app, the terminal's and the subtitles; the bands; the places;
// the shows; the façades the rest of the world reads; the menus, what is chosen in them,
// and the player there is on Windows; what plays them all.
const ORDER = [
  /^engine\/contract\.ts$/,
  /^(kit|songs)\//,
  /^(engine|terminal)\/|^lyrics\.ts$/,
  /^bands\//,
  /^places\//,
  /^shows\//,
  /^(scene|song|screen)\.ts$/,
  /^(menus\.tsx|(choices|windows)\.ts)$/,
  /^register\.tsx$/,
]
const layerOf = file => ORDER.findIndex(rule => rule.test(file))

const resolve = (from, to) => {
  const base = path.join(path.dirname(from), to)
  return [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find(file => file in text)
}
const NAMES = String.raw`(?:\{[^}]*\}|\*(?: as \w+)?|\w+(?:, \{[^}]*\})?)`
const imports = Object.fromEntries(files.map(file => [
  file,
  [...text[file].matchAll(new RegExp(`^(?:import|export) (type )?${NAMES} from '(\\.[^']*)'`, 'gm'))].map(([, type, to]) => ({ to: resolve(file, to) ?? to, isType: Boolean(type) })),
]))

// The albums; the places, a folder each; and the place of a show, that its card says.
const albums = [...(/ COLLECTIONS.*\[\n([\s\S]*?)\n\]/.exec(text['song.ts'] ?? '')?.[1] ?? '').matchAll(/ id: '([^']+)'/g)].map(([, album]) => album)
const places = new Set(files.flatMap(file => file.match(/^places\/([^/]+)\//)?.[1] ?? []))
const placeOf = show => /\bplace: '([^']+)'/.exec(text[`shows/${show}/index.ts`] ?? '')?.[1]

for (const file of files) {
  if (layerOf(file) < 0) say('un posto per ogni file', file)
  for (const { to, isType } of imports[file]) {
    // What the plugin tells Claude Code of itself is outside of hooks/: types only.
    if (to === '../types' && isType) continue
    if (!(to in text)) say('un import che non porta a niente', `${file} → ${to}`)
    // The contract says what the others are made of: of them it reads the types only.
    if (file === 'engine/contract.ts') {
      if (!isType) say('il contratto importa solo tipi', to)
      continue
    }
    if (layerOf(to) > layerOf(file)) say('si importa solo dagli strati prima', `${file} → ${to}`)
    const [ours, theirs] = [file, to].map(name => name.match(/^shows\/([^/]+)\//)?.[1])
    if (ours && theirs && ours !== theirs) say('una canzone non importa da un’altra', `${file} → ${to}`)
    if (ours && to.startsWith('places/') && to !== `places/${placeOf(ours)}/where.ts`) say('di un luogo una canzone legge solo le misure del suo', `${file} → ${to}`)
    if (file.startsWith('songs/') && !isType) say('i tempi importano solo tipi', `${file} → ${to}`)
    if (file.startsWith('engine/') && to.startsWith('terminal/')) say('il motore dell’app non legge il terminale', `${file} → ${to}`)
  }
}

// No circles among what is really imported.
const seen = new Map()
const visit = (file, trail) => {
  if (seen.get(file) === 'done') return
  if (seen.get(file) === 'open') return say('nessun giro di import', [...trail.slice(trail.indexOf(file)), file].join(' → '))
  seen.set(file, 'open')
  for (const { to, isType } of imports[file] ?? []) if (!isType && to in text) visit(to, [...trail, file])
  seen.set(file, 'done')
}
for (const file of files) visit(file, [])

// ---------- shows ----------

const shows = readdirSync(path.join(hooks, 'shows'), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(({ name }) => name)
const list = text['shows/index.ts'] ?? ''
for (const show of shows) {
  for (const part of ['index.ts', 'stage.ts', 'terminal.ts']) if (!(`shows/${show}/${part}` in text)) say('una cartella intera per canzone', `manca shows/${show}/${part}`)
  if (!(`songs/${show}.ts` in text) || !existsSync(path.join(root, 'tools/songs', `${show}.mjs`))) say('uno spartito e i suoi tempi per canzone', show)
  if (!list.includes(`from './${show}'`)) say('ogni canzone nella lista', show)
}

// ---------- words ----------

// Where a syllable holds the end of a word and another one, as in "Spengo il computer", the
// voice says both: each letter that is read there is sung, in that order. Two that are the
// same and touch are one, sung with the second if a syllable ends between them; an "h" is
// silent; an "o" may be a "u" before another vowel. (Within one word the spelling is free: it
// is there that a "live" is sung "laiv".)
const lettersOf = words => words.normalize('NFD').toLowerCase().replace(/[^a-z]|h/g, '').replace(/(.)\1+/g, '$1')
for (const show of shows) {
  const { default: score } = await import(path.join(root, 'tools/songs', `${show}.mjs`))
  for (const { syl } of score.lines) for (const [i, [shown, sung]] of syl.entries()) {
    if (sung === null || !/\p{L}[ '’]+\p{L}/u.test(shown)) continue
    const [here, [first]] = [lettersOf(shown), lettersOf(syl[i + 1]?.[0] ?? '') || ' ']
    const everyLetter = (here.endsWith(first) ? here.slice(0, -1) : here).replace(/o(?=[aeiu])/g, '[ou]').replace(/\[ou\]|./g, '$&.*')
    if (!new RegExp(everyLetter).test(lettersOf(sung))) say('la voce dice ogni parola che si legge', `${show}: «${shown.trim()}» è cantato «${sung}»`)
  }
}

// ---------- names ----------

// What is shared knows no song, album or place by name, but for the contract, that lists
// albums and places. Only text between quotes counts: some of those names are common words
// in a comment.
const ids = new Set([
  ...shows,
  ...Object.values(text).flatMap(code => [...code.matchAll(/\bid: '([^']+)', title:/g)].map(([, id]) => id)),
  ...albums,
  ...places,
])
for (const file of files) {
  if (!/^(engine|kit|bands|terminal)\//.test(file) || file === 'engine/contract.ts') continue
  for (const [, words] of text[file].replace(/^\s*\/\/.*$/gm, '').matchAll(/'([^'\n]*)'/g)) if (ids.has(words)) say('il motore non fa nomi', `${file} dice '${words}'`)
}

// The drawings a place gives a name to are its own: that name starts with the place's.
for (const file of files) {
  for (const [, name, place] of text[file].matchAll(/['#](([a-z]+)[A-Z]\w*)/g)) {
    if (places.has(place) && !file.startsWith(`places/${place}/`)) say('i disegni di un luogo restano nel luogo', `${file} usa ${name}`)
  }
}

// ---------- size ----------

// What is written by hand can be read without scrolling for long, down or to the right:
// not so the songs' timings, that a tool writes, their scores, where a line sung is a line
// written, and a list of imports.
const [ROWS, COLUMNS] = [500, 200]
const byHand = [
  ...files.filter(file => !file.startsWith('songs/')).map(file => path.join('hooks', file)),
  ...['tests', 'tools'].flatMap(dir => readdirSync(path.join(root, dir), { recursive: true }).map(name => path.join(dir, name))),
].filter(file => /\.(tsx?|mjs)$/.test(file) && !file.startsWith(path.join('tools', 'songs')))
for (const file of byHand) {
  const lines = readFileSync(path.join(root, file), 'utf8').trimEnd().split('\n')
  if (lines.length > ROWS) say(`al massimo ${ROWS} righe`, `${file} ne ha ${lines.length}`)
  lines.forEach((line, i) => {
    if (line.length > COLUMNS && !line.startsWith('import ')) say(`al massimo ${COLUMNS} caratteri per riga`, `${file}:${i + 1} ne ha ${line.length}`)
  })
}

if (broken.length) {
  console.error(broken.join('\n'))
  process.exit(1)
}
console.log(`${files.length} file in ordine, ${shows.length} canzoni complete`)
