import type { EngineInterface, On, Register } from 'claude-code'

const FILE_NAME = 'IDEAS.md'
const DONE = '## Done'
const TOP =
  '# Ideas\n\nSaved with /idea. Done: move the line under "## Done" with the day it was done in front ' +
  '(`- 2026-11-11 — <text> (saved <its date>)`). Dropped: delete the line.\n\n'

const two = (n: number) => String(n).padStart(2, '0')
const when = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`
}

async function path($: EngineInterface) {
  const root = (await $.session.root().catch(() => '')) || (await $.session.cwd().catch(() => ''))
  const dir = root.replace(/\\/g, '/').replace(/\/$/, '')

  const isNew = `${dir}/${FILE_NAME}`, old = `${dir}/IDEIAS.md`
  if (await $.fs.read(isNew).then(() => false, () => true) && await $.fs.read(old).then(() => true, () => false)) return old
  return isNew
}

const isDone = (l: string) => /^##\s+(done|feitas)\b/i.test(l.trim())

function newestFirst(lines: string[]) {
  const date = (l: string) => /^- (\d{4}-\d\d-\d\d(?: \d\d:\d\d)?)/.exec(l)?.[1] ?? ''
  return lines.map((l, i) => ({ l, i })).sort((a, b) => date(b.l).localeCompare(date(a.l)) || b.i - a.i).map(x => x.l)
}

function split(text: string) {
  const lines = text.split('\n')
  const cut = lines.findIndex(isDone)
  const before = cut < 0 ? lines : lines.slice(0, cut)
  const after = cut < 0 ? [] : lines.slice(cut + 1)
  return { linhas: lines, corte: cut, esperando: before.filter(l => l.startsWith('- ')), feitas: after.filter(l => l.startsWith('- ')) }
}

function append(current: string, line: string) {
  if (!current) return TOP + line + '\n'
  const { linhas: lines, corte: cut } = split(current)
  if (cut < 0) return (current.endsWith('\n') ? current : `${current}\n`) + line + '\n'
  let end = cut
  while (end > 0 && lines[end - 1].trim() === '') end--
  return [...lines.slice(0, end), line, '', ...lines.slice(cut)].join('\n')
}

async function idea($: EngineInterface, e: { args: string }) {
  const c = await path($)
  const name = c.split('/').pop() || FILE_NAME
  const current = await $.fs.read(c).catch(() => '')
  const text = (e.args ?? '').replace(/\s+/g, ' ').trim()
  if (!text) {
    const { esperando: waiting, feitas: doneOnes } = split(current)
    if (!waiting.length && !doneOnes.length) return { text: `no ideas saved in this project. /idea <text> saves one.` }
    const top = waiting.length
      ? `${waiting.length} idea${waiting.length > 1 ? 's' : ''} (${name}), newest first:\n${newestFirst(waiting).join('\n')}`
      : `no ideas waiting (${name}).`
    const low = doneOnes.length ? `\n\ndone (${doneOnes.length}), newest first:\n${newestFirst(doneOnes).join('\n')}` : ''
    return { text: top + low }
  }
  await $.fs.write(c, append(current, `- ${when(await $.clock.now())} — ${text}`))
  return { text: `idea saved to ${name}. /idea shows them all.` }
}

export const COMMAND = {
  name: 'idea',
  description: "Saves an idea to the project's IDEAS.md without stopping Claude; /idea alone shows them all",
  argumentHint: '[idea text]',
  immediate: true as const,
}

export const hooks = (on: On) => {
  on('command.run', { command: 'idea' }, idea)

  on('command.run', { command: 'lessons:idea' }, idea)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register(COMMAND)
    return next(e)
  })
  hooks(on)
}
