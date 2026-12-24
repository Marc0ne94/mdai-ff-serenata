import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { register } from '../hooks/register'
import { SONGS } from '../hooks/song'
import { typed } from './session'

// The band costs no token: it calls no model, no agent and no network, and leaves
// the model nothing to read.

// What costs tokens, by the engine's own types (.claude-plugin/types/claude-code):
// a model that answers; an agent, or what can start one; words the model
// reads, now or at its next turn, as a file or a setting can be; and what
// leaves this computer.
const COSTLY = [
  'model.complete', 'model.fork', 'model.classify', 'session.compact', 'turn.abort',
  'agent.spawn', 'agent.register', 'tool.call', 'command.run', 'mcp.call', 'process.run',
  'prompt.submit', 'prompt.fill', 'prompt.suggest', 'session.append', 'session.send', 'tool.register', 'mcp.connect', 'ui.ask',
  'fs.write', 'config.set', 'env.set',
  'http.fetch', 'session.authorize', 'telemetry.log', 'telemetry.mark',
]
// What the band may call: it draws, plays, waits, remembers, and asks where it
// is; the one program it starts is looked at below. Any other name, a newer
// engine's too, is to be looked at before it passes.
const FREE = [
  /^(audio|clock|state|store)\.\w+$/, /^ui\.(?!ask$)\w+$/, /^(env|settings)\.(get|read)$/, /^fs\.(exists|list|read|stat)$/,
  /^process\.spawn$/, /^command\.(list|register)$/, /^session\.(cwd|id|repo|root|surfaces?|version)$/,
]
const isFree = (call: string) => FREE.some(rule => rule.test(call))

// What register() listens to: each event with its matcher.
function listened() {
  const heard: { event: string; matcher: Record<string, unknown> }[] = []
  const listen = (event: string, ...rest: unknown[]) => {
    heard.push({ event, matcher: (rest.length > 1 ? rest[0] : {}) as Record<string, unknown> })

    return { catch: () => {} }
  }
  register(listen as unknown as On, {})

  return heard
}

test('what costs is not on the list of what is free', () => {
  expect(COSTLY.filter(isFree)).toEqual([])
})

test('zero AI, zero tokens: the mod calls no model, no agent and no network, and hears no prompt and no reply', async ($, on) => {
  // Before it loads a mod the engine reads what its module, and every file it
  // imports, hooks and calls; at run time it refuses any call not in that list.
  let uses: { events: readonly string[]; calls: readonly string[] } = { events: [], calls: [] }
  // What the folder brings beside the module (an older engine does not say).
  let brings: Record<string, readonly unknown[] | undefined> = {}
  on('plugin.register', (_, e, next) => {
    if (e.name === 'serenata') {
      uses = e.uses
      brings = (e as { provides?: typeof brings }).provides ?? {}
    }

    return next(e)
  })
  const commands: string[] = []
  on('command.register', (_, e) => {
    commands.push(e.name)

    return { value: { command: e.name } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(uses.calls).toContain('audio.play')
  expect(uses.calls.filter(call => !isFree(call))).toEqual([])
  // No skill, agent, server or prompt of its own, which the model would read of in every session.
  const read = ['skills', 'agents', 'commands', 'mcpServers', 'lspServers', 'outputStyles', 'workflows', 'monitors', 'hooks']
  expect(read.filter(kind => brings[kind]?.length)).toEqual([])

  // It hears the session start and end, its own two commands, and what is drawn.
  const heard = listened()
  const events = [...new Set([...uses.events, ...heard.map(h => h.event)])]
  expect(events.filter(event => !['session.start', 'session.end', 'command.run', 'ui.render'].includes(event))).toEqual([])
  expect(commands.sort()).toEqual(['canta', 'serenata'])
  expect(heard.filter(h => h.event === 'command.run').map(h => h.matcher.command).sort()).toEqual(commands)
})

test('a command answers with a line for the person, leaves the model no note, and starts no program but the player', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const session = mock.session(on)
  on('audio.play', () => ({ value: undefined }))
  const programs: (string | undefined)[] = []
  on('process.spawn', async function* (_, e) {
    programs.push(e.argv[0])

    return { value: { code: 0, signal: null } }
  })
  for (const [command, args] of [['serenata', ''], ['serenata', 'off'], ['serenata', 'on'], ['canta', ''], ['canta', '2'], ['canta', 'boh']] as const) {
    const answer = await $.command.run(typed(command, args))
    // `context` would be a message to the model that nobody sees, and a `text` not
    // marked for display only would be read by the model with the person's next
    // message, as an older Claude Code has it read all the same: so one line, or
    // the list of the songs for whoever asks for one there is not.
    expect(answer.context).toBeUndefined()
    expect(answer).toMatchObject({ isTextDisplayOnly: true })
    expect(answer.text?.length ?? 0).toBeLessThan(args === 'boh' ? 60 * (SONGS.length + 1) : 120)
    await clock.advance(2000)
  }
  expect(session.appended()).toEqual([])
  // Windows plays the song through PowerShell.
  expect(programs.filter(program => program !== 'powershell.exe')).toEqual([])
})
