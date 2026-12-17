import type { EngineInterface, On, Register, RenderElement } from 'claude-code'

const bar = (p: string) => p.replace(/\\/g, '/').replace(/\/$/, '')
const PANE = 'budget'
let report = ''

async function script($: EngineInterface) {
  if ($.plugin.name !== 'budget') return bar($.plugin.root) + '/scripts/savings.js'
  const home = (await $.env.get('HOME')) || (await $.env.get('USERPROFILE')) || ''
  return bar(home) + '/.claude/lessons/savings.js'
}

async function run($: EngineInterface, args: string[]) {
  const r = await $.process.run(['node', await script($), '--budget', ...args], { timeoutMs: 120000 })
    .catch((err: unknown) => ({ exitCode: 1, stdout: '', stderr: String(err) }))
  if (r.exitCode !== 0 || !r.stdout.trim()) throw new Error((r.stderr || 'no output').trim().split('\n')[0])
  return r.stdout.trimEnd()
}

async function budget($: EngineInterface, e: { args: string }) {

  const args = e.args.split(/\s+/).filter(a => /^\d{1,4}$/.test(a) || /^(here|aqui)$/i.test(a))
  try {
    report = await run($, [...args, '--md'])
    const isOpen = await $.ui.open({ id: PANE, title: 'Usage', closeOnEscape: true }).catch(() => undefined)
    if (isOpen?.isPlaced) return { text: 'usage report open in the pane beside the chat (Esc closes it).' }
    return { text: await run($, args) }
  } catch (err) {
    return { text: `/spending didn't run: ${(err as Error).message}` }
  }
}

export const COMMAND = {
  name: 'spending',
  description: 'Where your usage went in the last days, in dollars; [days] (default 7) and here = this project only (lessons)',
  argumentHint: '[days] [here]',
  immediate: true as const,
}


export const hooks = (on: On) => {
  on('command.run', { command: 'spending' }, budget)
  on('command.run', { command: 'lessons:spending' }, budget)
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Markdown } = $.ui.resolve(e)
    return h(Markdown, { text: report || 'Type /spending to see where your usage went.' }) as RenderElement
  })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register(COMMAND)
    return next(e)
  })
  hooks(on)
}
