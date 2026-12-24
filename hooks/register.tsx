import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderInput } from 'claude-code'

import type { Run } from '../types'
import { isOn, pickCollection, picked, pickSong, pickSound, pickVoice, recall, toggleLyrics, toggleSettings, turn } from './choices'
import type { Song } from './engine/contract'
import { lyrics, LYRICS } from './lyrics'
import type { Does, Picked } from './menus'
import { collectionLabel, GAP, LABELS, saysIn, settings, SING, songMenus, STOP } from './menus'
import { badge, band, closingOf, STAGE } from './scene'
import type { Fit } from './screen'
import { encode, fit, frameAt } from './screen'
import { assetOf, songOf, SONGS } from './song'
import { isWindows, playerOf } from './windows'

// The band above the prompt: its two commands, the song it plays, and what is drawn while
// it does. What it is set to is in choices.ts.

// The song on stage, for whoever draws it.
const run = atom({ plugin: 'serenata', key: 'run' } as const, null)

// ---------- what plays ----------

// What plays now. A reload starts these over, and ends the audio too.
let playing: AbortController | null = null
let timers: { cancel: () => void }[] = []
// Whether a song has waited for the surface since the module loaded, and the surfaces
// that have asked for the band, shown or not (see sing).
let isWarm = false
const askedOn = new Set<string>()
// The song whose stage a survey of Claude Code's has taken off the desktop. Drawn again it
// would start over, with the song well on its way: only its buttons come back.
let covered = 0
// The stage in a terminal, while one is drawn there, and what paints its frames.
type Screen = { requestId: string; key: string; id: number; song: Song; size: Fit; cells: string; refused: number }
let screen: Screen | null = null
let frames: { cancel: () => void } | null = null

function halt() {
  playing?.abort()
  playing = null
  timers.forEach(timer => timer.cancel())
  timers = []
  darken()
}

// No stage in the terminal any more: nothing is painted until one is drawn again.
function darken() {
  frames?.cancel()
  frames = null
  screen = null
}

// The stage's animations count from the moment its drawing is created, so each
// song clears the stage first and draws a new one a moment later, with the audio.
// The song is the current one from the first line: a halt() during any wait
// below (Stop, another song, /serenata off) aborts it, and it goes no further.
// It plays only while the band is shown: a hidden one has no Stop.
async function sing($: EngineInterface) {
  halt()
  const controller = new AbortController()
  playing = controller
  await update($, run, () => null)
  // The picked song, in the sound and voice it is set to now: what the menus show.
  const { song, sound, voice } = await picked($)
  const isUp = await isOn($)
  if (controller.signal.aborted || !isUp) return abandon(controller)
  const asset = assetOf(song, sound, voice)
  // The surface takes a while to set up its first drawing of a session, while
  // the audio starts at once: the first song waits for the quiet band's badge,
  // unless the band is on a terminal alone, which draws at once.
  const isInstant = askedOn.size === 1 && askedOn.has('terminal')
  const wait = isWarm || isInstant ? 150 : 1200
  timers.push($.clock.after(wait, () => void start($, controller, song, asset)))
}

async function start($: EngineInterface, controller: AbortController, song: Song, asset: string) {
  isWarm = true
  // On Windows the song takes about a second to start: the stage waits for it.
  if (isWindows($.plugin.root)) {
    void playOnWindows($, controller, song, asset).catch(() => failed($, controller))

    return
  }
  if (!(await showStage($, controller, song))) return
  $.audio.play({ asset }, { signal: controller.signal }).catch(() => failed($, controller))
}

// Draws the stage for the song, unless it was stopped meanwhile, and sees to
// its end: when the clip is over the band is no longer playing, so picking a song
// afterwards plays nothing until Canta. The stage keeps its last frame on the
// desktop, and closes in a terminal.
async function showStage($: EngineInterface, controller: AbortController, song: Song) {
  const id = await $.clock.now()
  if (controller.signal.aborted || !(await isOn($))) return abandon(controller)
  await update($, run, current => (controller.signal.aborted ? current : { id, song: song.id }))
  if (controller.signal.aborted) return false
  timers.push($.clock.after(Math.ceil(song.duration * 1000), () => void finish($, controller, id)))

  return true
}

// A song that will not play after all: no longer the one playing.
function abandon(controller: AbortController) {
  controller.abort()
  if (playing === controller) playing = null

  return false
}

// A song that cannot be heard, unless it was stopped: the person is told. A stage
// that is up goes on to its end; without one, or once the plugin is unloaded, the
// song ends here.
async function failed($: EngineInterface, controller: AbortController) {
  if (controller.signal.aborted) return
  $.ui.toast('Non riesco a suonare la canzone.')
  if (!(await read($, run).catch(() => null))) abandon(controller)
}

async function finish($: EngineInterface, controller: AbortController, id: number) {
  if (playing !== controller) return
  playing = null
  await update($, run, current => (current && current.id === id ? { ...current, isOver: true } : current))
}

// Windows plays the song with its own media player (see windows.ts), that lives as
// long as the loop: a stop, or a reload, ends the two of them, and the song. It writes
// a dot while it plays, the first once the song is really playing: the stage appears
// with that. While it loads it writes nothing, and a stop does not wait for it.
async function playOnWindows($: EngineInterface, controller: AbortController, song: Song, asset: string) {
  const player = $.process.spawn({ argv: playerOf($.plugin.root, asset) })
  controller.signal.addEventListener('abort', () => void player.return({ code: null, signal: null }).catch(() => {}))
  let isPlaying = false
  for await (const chunk of player) {
    if (controller.signal.aborted) break
    if (!isPlaying && chunk.stream === 'stdout') {
      isPlaying = true
      if (!(await showStage($, controller, song))) break
    }
  }
  if (!controller.signal.aborted && (await player.result).code !== 0) throw new Error('song failed')
}

async function stop($: EngineInterface) {
  halt()
  await update($, run, () => null)
}

// ---------- what is asked for ----------

// What the menus ask for, done. A song on stage gives way to it at once.
function does($: EngineInterface): Does {
  const andSing = async (choice: Promise<void>) => {
    await choice
    if (playing) await sing($)
  }

  return {
    collection: id => void andSing(pickCollection($, id)),
    song: id => void andSing(pickSong($, id)),
    sound: id => void andSing(pickSound($, id)),
    voice: id => void andSing(pickVoice($, id)),
    lyrics: () => void toggleLyrics($),
    settings: () => void toggleSettings($),
  }
}

// The song /canta names: its number in the list of all songs, its id, or the start of its
// title, whose apostrophe a phone writes curly.
function songNamed(arg: string): Song | undefined {
  const text = arg.trim().toLowerCase().replace(/’/g, "'")
  const number = Number(text)
  if (Number.isInteger(number) && number >= 1) return SONGS[number - 1]

  return SONGS.find(song => song.id === text) ?? SONGS.find(song => song.title.toLowerCase().startsWith(text))
}

// ---------- the stage in a terminal ----------

// The terminal's stage moves nine times a second, by painting its cells anew:
// the band is not drawn again, no state is written, and a frame like the one
// before is not sent. Each frame calls the next, until the song is over. While
// something else has the band's place (a dialog) its cells are refused: it
// tries more slowly, and goes on from the right second when the band is back.
const FRAME = 110
const RETRY = 500
// More refusals than these in a row, and the stage is away, not just late.
const REFUSALS = 5

async function paint($: EngineInterface) {
  const at = screen
  if (!at) return
  const now = await $.clock.now().catch(() => null)
  if (screen !== at) return
  if (now === null) {
    frames = $.clock.after(RETRY, () => void paint($))

    return
  }
  const second = (now - at.id) / 1000
  const cells = encode(frameAt(at.song, second, at.size))
  if (cells !== at.cells) {
    const { columns, rows } = at.size
    const { deny } = await $.ui.blit({ requestId: at.requestId, key: at.key, cells, columns, rows }).catch(() => ({ deny: 'failed' }))
    if (screen !== at) return
    at.cells = deny ? '' : cells
    at.refused = deny ? at.refused + 1 : 0
  }
  if (second >= at.song.duration) darken()
  else frames = $.clock.after(at.refused > REFUSALS ? RETRY : FRAME, () => void paint($))
}

// The cells a drawing of the stage starts from, with the painting under way,
// unless the song was stopped while it was drawn.
async function raise($: EngineInterface, stage: Pick<Screen, 'requestId' | 'key' | 'id' | 'song' | 'size'>) {
  const cells = encode(frameAt(stage.song, ((await $.clock.now()) - stage.id) / 1000, stage.size))
  darken()
  if (playing) {
    screen = { ...stage, cells, refused: 0 }
    frames = $.clock.after(FRAME, () => void paint($))
  }

  return cells
}

// Whoever asked Claude Code for less motion sees the words, without the stage. An
// older Claude Code may answer with all of its settings, not the one asked for.
async function wantsLessMotion($: EngineInterface) {
  const told: unknown = await $.settings.read({ key: 'prefersReducedMotion' }).catch(() => false)

  return told === true || (told !== null && typeof told === 'object' && 'prefersReducedMotion' in told && told.prefersReducedMotion === true)
}

// ---------- on and off ----------

// What a command answers: words for the person alone, which from Claude Code
// 2.1.326 on no request to the model carries, so that they cost no tokens.
const answer = (text: string) => ({ text, isTextDisplayOnly: true }) as const

// Shows or hides the band, and remembers the choice for the next sessions.
async function show($: EngineInterface, value: boolean) {
  if (!value) await stop($)
  await turn($, value)
}

// ---------- the band, as it is drawn ----------

// What is drawn and takes no room.
const HIDDEN = { height: 0, overflow: 'hidden' } as const
// The cells of the desktop's band that hold in one row the longest there is with the settings
// hidden: in fewer, as in the column the app opens with, their button says less.
const ONE_ROW = 94

// On the desktop: while a song plays its stage and its words, and under them, or alone, the
// row of the menus.
function onDesktop($: EngineInterface, e: RenderInput<'AbovePrompt', 'desktop'>, p: Picked, current: Run | null) {
  const { Box, Button, Select, Svg, Text } = $.ui.resolve(e)
  const cells = e.props.bodyColumns
  const labels = LABELS[cells < ONE_ROW ? 'narrow' : 'wide']
  // Left, what to play; right, how. Both halves grow to share the row, so
  // the settings keep to the right edge, on the row below too when a
  // narrow band wraps them.
  const row = (left: JSX.Element[]) => (
    <Box flexDirection="row" flexWrap="wrap">
      <Box flexDirection="row" flexWrap="wrap" flexGrow={1}>
        {left}
        {songMenus({ Select, Button }, p, labels, does($))}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" flexGrow={1} justifyContent="flex-end">
        {settings({ Select, Button }, p, labels, does($))}
      </Box>
    </Box>
  )
  if (!current) {
    return row([
      <Svg key="badge" source={badge()} alt="Claude in pixel art accanto a un cuore" isInteractive width={64} height={32} />,
      <Text key="title"> Claude canta per te </Text>,
      <Button key="sing" variant="primary" label={SING} onPress={() => void sing($)} />,
    ])
  }

  const buttons = row([
    <Button key="sing" label="▶ Ancora" onPress={() => void sing($)} />,
    <Button key="stop" label={STOP} onPress={() => void stop($)} />,
  ])
  if (current.id === covered) return buttons

  // The desktop's interactive frame takes no size of its own (left to it,
  // it comes up 300 by 150 pixels), and the band tells its width in cells
  // only. A cell of the desktop's band measured 8.85 pixels of drawing room,
  // or 8.5 a cell counting the five the band keeps at its right end, less the
  // band's padding: the smaller of the two readings, so that the stage does not
  // overflow the band, unless this is narrower than the 360 pixels it has at least.
  const width = Math.floor(Math.min(1600, Math.max(360, Math.min(cells * 8.85, (cells + 5) * 8.5 - 16))))
  const highOf = (drawing: typeof STAGE | typeof LYRICS) => Math.round((width * drawing.height) / drawing.width)
  const song = songOf(current.song)

  return (
    <Box flexDirection="column">
      {/* The stage and, under it, the subtitles in a strip of their own: drawn together, so both count from the same
          moment. Hidden, the strip is there all the same, without its height: one that came later would start from
          its own beginning, out of time with the song, or take the stage back to it. */}
      <Box key={`stage-${current.id}`} flexDirection="column">
        <Svg source={band(current.id, song)} alt={`Claude e la sua band cantano «${song.title}»`} isInteractive width={width} height={highOf(STAGE)} />
        <Box flexDirection="column" {...(p.hasLyrics ? {} : HIDDEN)}>
          <Svg source={lyrics(current.id, song, closingOf(song))} alt={`Le parole di «${song.title}»`} isInteractive width={width} height={highOf(LYRICS)} />
        </Box>
      </Box>
      {buttons}
    </Box>
  )
}

// In a terminal: the row of the menus and, while a song plays, its stage above it, if the
// band is open and there is room for both. On the main screen, where the band may take the
// whole terminal, it keeps to about half of it.
async function inTerminal($: EngineInterface, e: RenderInput<'AbovePrompt', 'terminal'>, p: Picked, current: Run | null) {
  const { Box, Button, Raster, Select, Text } = $.ui.resolve(e)
  const { bodyColumns, maxRows } = e.props
  const isSinging = current !== null && !current.isOver
  const { title, labels, rows } = isSinging ? saysIn(bodyColumns, p, '♪ Claude sta cantando…', STOP) : saysIn(bodyColumns, p, '🌹 Claude canta per te', SING)
  const row = (
    <Box flexDirection="row" flexWrap="wrap" columnGap={GAP}>
      <Text>{title}</Text>
      {isSinging ? (
        <Button key="stop" label={STOP} onPress={() => void stop($)} />
      ) : (
        <Button key="sing" variant="primary" label={SING} onPress={() => void sing($)} />
      )}
      {songMenus({ Select, Button }, p, labels, does($))}
      {settings({ Select, Button }, p, labels, does($))}
    </Box>
  )
  const most = e.viewport?.isFullscreen ? maxRows : Math.floor(maxRows * 0.6)
  const size = isSinging && playing && !e.props.isCollapsed ? fit(bodyColumns, most - rows, { hasStage: !(await wantsLessMotion($)), hasWords: p.hasLyrics }) : null
  // A Claude Code that cannot paint cells has the row alone.
  if (!current || !size || !Raster) {
    darken()

    return row
  }
  const key = `stage-${current.id}`
  const cells = await raise($, { requestId: e.requestId, key, id: current.id, song: songOf(current.song), size }).catch(() => null)
  // The buttons matter more than the show: without a stage the row stays, Stop with it.
  if (cells === null) return row

  return (
    <Box flexDirection="column">
      <Raster key={key} columns={size.columns} rows={size.rows} cells={cells} />
      {row}
    </Box>
  )
}

// ---------- what it listens to ----------

// The mods share a second and a half to end a session in, and then what it kept is gone.
const LONGEST_END = 2000

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'serenata',
      description: 'Accende o spegne la band di Claude sopra il prompt',
      argumentHint: 'on|off',
    })
    await $.command.register({
      name: 'canta',
      description: 'Claude e la sua band cantano la canzone scelta',
      argumentHint: '[numero o nome della canzone]',
    })
    await recall($)
    // A song from before a reload has no audio any more: start from the quiet band.
    await update($, run, () => null)

    return next(e)
  })

  // The process may go on after it, as with a /clear, with no session.start and nothing of
  // what the session kept: the band goes quiet here, and then is set as it was. What was
  // kept goes once every mod is done, or, if one is slow, when the time they share is over:
  // the band is set after the one and after the other.
  on('session.end', async ($, e, next) => {
    const goesOn = e.reason === 'clear' || e.reason === 'resume'
    if (goesOn) $.clock.after(LONGEST_END, () => void recall($))
    await stop($)
    const ended = await next(e)
    if (goesOn) $.clock.after(100, () => void recall($))

    return ended
  })

  on('command.run', { command: 'serenata' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === 'on') {
      await show($, true)

      return answer('Band accesa: premi ▶ Canta o scrivi /canta.')
    }
    if (arg === 'off') {
      await show($, false)

      return answer('Band spenta. /serenata on per riaccenderla.')
    }

    return answer(`La band è ${(await isOn($)) ? 'accesa' : 'spenta'}: usa /serenata on oppure /serenata off.`)
  })

  // Singing needs the band on stage, so /canta turns it on.
  // `/canta 2` or `/canta serenata` picks the song first.
  on('command.run', { command: 'canta' }, async ($, e) => {
    if (e.args.trim()) {
      const song = songNamed(e.args)
      if (!song) {
        const list = SONGS.map((s, i) => `${i + 1}. ${s.title} (${collectionLabel(s.collection)})`).join('\n')

        return answer(`Non conosco questa canzone. Quelle che so:\n${list}`)
      }
      await pickSong($, song.id)
    }
    await show($, true)
    await sing($)

    return answer(`Claude sta cantando «${(await picked($)).song.title}» ♥`)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    askedOn.add(e.surface)
    const current = await read($, run)
    if (e.props.hasSurvey && e.surface === 'desktop' && current) covered = current.id
    if (e.props.hasSurvey || !(await isOn($))) return next(e)
    if (e.surface === 'desktop') return onDesktop($, e, await picked($), current)
    if (e.surface === 'terminal') return inTerminal($, e, await picked($), current)

    return next(e)
  })
}
