import type { On } from 'claude-code'
import type { Engine } from 'claude-code/testing'
import { mock } from 'claude-code/testing'

// A session of Claude Code as the tests need one: where the band is drawn, what a person
// types, and the engine's side of what the mod asks for.

const PROPS = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 20,
  bodyColumns: 80,
  scroll: { offset: 0, bodyRows: 19 },
  view: {},
} as const

// The band above the prompt, on the desktop and in a terminal that has the whole screen.
export const ON_DESKTOP = { plugin: 'serenata', component: 'AbovePrompt', surface: 'desktop', props: PROPS } as const
// How wide the desktop's band is, in cells: in the column the app opens with, and in the wide one.
export const COLUMN = { opens: 85, wide: 107 }
export const bandOf = (bodyColumns: number) => ({ ...ON_DESKTOP, props: { ...PROPS, bodyColumns } })
export const IN_TERMINAL = { ...ON_DESKTOP, surface: 'terminal', props: { ...PROPS, bodyColumns: 120 }, viewport: { columns: 125, rows: 40, isFullscreen: true } } as const

// A command as the person types it at the prompt.
export const typed = (command: string, args = '') => ({
  command,
  args,
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
}) as const

// The clips played, in their order; each of them is over at once.
export function clipsOf(on: On) {
  const played: string[] = []
  on('audio.play', (_, e) => {
    played.push(String(e.clip.asset))

    return { value: undefined }
  })

  return played
}

// Starts a session, that takes the commands the mod gives it.
const STARTS = { cwd: '/', surface: 'desktop', isInteractive: true } as const
export async function started($: Engine, on: On) {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  await $.session.start(STARTS)

  return { again: () => $.session.start(STARTS) }
}

// A store in memory the test can look into, as the engine keeps the mod's own.
export function storeIn(on: On, entries: Record<string, unknown> = {}) {
  const memory: Record<string, unknown> = { ...entries }
  on('store.get', (_, e) => ({ value: memory[e.key] }))
  on('store.set', (_, e) => {
    memory[e.key] = e.value

    return { value: undefined }
  })

  return memory
}

// The song a stage is drawn for, from the comment that is written in it.
export const songOnStage = async (ui: { findAll: (q: { type: string }) => Promise<{ props: Record<string, unknown> }[]> }) =>
  (await ui.findAll({ type: 'Svg' }))
    .map(svg => String(svg.props.source))
    .map(source => /<!-- song (\S+) -->/.exec(source)?.[1])
    .find(Boolean)

// Records the cells of each frame that is painted; while `isUp` says no the terminal
// refuses them, as it does behind a dialog.
export function painter(on: On, isUp = () => true) {
  const blits: string[] = []
  on('ui.blit', (_, e) => {
    if ('cells' in e) blits.push(String(e.cells))

    return { value: isUp() ? {} : { deny: 'not mounted' } }
  })

  return blits
}

// A clock, a store and a player that never ends, as a session has them.
export function session(on: On) {
  mock.store(on)
  on('audio.play', () => new Promise(() => {}))

  return mock.clock(on, { now: 1000 })
}

// The band mounted and singing, its first frame up.
export async function singing($: Engine, clock: { advance: (ms: number) => Promise<unknown> }, site: object = IN_TERMINAL) {
  const ui = await $.ui.mount(site as typeof IN_TERMINAL)
  await ui.press({ key: 'sing' })
  await clock.advance(1300)

  return ui
}

// What looks at every song can take a slow computer longer than the five seconds a test has
// by itself.
export const SLOW = { timeoutMs: 60_000 }
