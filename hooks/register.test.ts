import { expect, test } from 'claude-code/testing'

for (const [title, surface, entrypoint, isActive] of [
  ['Desktop session', null, 'claude-desktop', true],
  ['TUI', 'terminal', 'cli', false],
  ['TUI in the app\'s terminal panel', 'terminal', 'claude-desktop', false],
  ['headless SDK run', null, 'sdk-cli', false],
] as const) {
  test(`${title}: theme ${isActive ? 'on' : 'untouched'}`, async ($, on) => {
    const calls: string[] = []
    on('env.get', () => ({ value: entrypoint }))
    on('theme.set', () => {
      calls.push('theme')
      return { value: { isDrawn: true, requestId: 'test' } }
    })
    on('command.register', () => {
      calls.push('command')
      return { value: { command: 'update-clock-solar' } }
    })
    on('session.start', (_, e) => ({ cwd: e.cwd }))

    await $.session.start({ cwd: '/', surface, isInteractive: surface !== null })

    expect(calls).toEqual(isActive ? ['theme', 'command'] : [])
  })
}
