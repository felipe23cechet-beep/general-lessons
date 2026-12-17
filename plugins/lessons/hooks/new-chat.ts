import type { EngineInterface, Register, RenderElement } from 'claude-code'
import type { NewChatPanel } from '../types'

let LIMIT = 200_000

const GRACE = 20_000
const CACHE_MS = 60 * 60 * 1000
const FILE_NAME = '.new-chat.md'

const REGISTER = false
const HANDOFF_CMD = '/lessons:new-chat'

export const otherCommands: Parameters<EngineInterface['command']['register']>[0][] = []

const END_WAIT = `If the mark is WAIT, your last message ALREADY reached the person and already was the message that stops: the final message is ONE line only — "Handoff saved; when you come back, open a new chat and say *continue*." — in the person's language, and it never repeats, sums up or rewrites anything that message said (they'd read it twice). Only something that changed after it (the next step itself changed) gets one more line.`
const request = (reason: string, atEnd = false) => [
  `[new-chat] ${reason} This is NOT a reason to stop: it's a chat handoff, and the work carries on in the new chat. Write the handoff in AT MOST 3 tool calls, without rereading anything (what you need is already in the conversation):`,
  `1. ONE edit to the project's state file (PROGRESS.md or the like, if there is one), anchored on the block's title line: where you stopped and the next step.`,
  `2. ONE write of \`${FILE_NAME}\`: the resume prompt, in the person's voice, that the new chat reads first (only ONE line pointing to this file is pasted; the person never sees the file's text). With CONTINUE, it STARTS with the section "WHAT'S ALREADY DONE": what was done and what was FOUND, one line per item, with the number (a triage or analysis of a collection keeps its verdict per item or group of items — never the count alone; a finding written to a project file — a plan, notes, an analysis — comes in with its content, never as a pointer to that file nor as a to-do "tell the person the findings": a pointer is never told, and the report slid through four restarts that way); what was TRIED and didn't work, with why (so the new chat doesn't try it again); the files that matter; and, quoted word for word, the person's requests and questions, each with what was done about it or "not yet" (the person never reads this file, and the chat that goes away takes with it whatever nobody repeats). If the prompt that opened THIS chat already had that section, MERGE the two into one list — never one block per chat, nor "From the chat of…": the same subject becomes one line, an item a later chat changed keeps only its final state, and a request already answered leaves the request list and goes in as done; but an item a message of THIS chat already showed the person (a final message that stopped, or a reply) — showed means its content, not its headline: a triage told as "triaged, 4 went in" was NOT shown, and its per-item verdicts stay in WHAT'S ALREADY DONE until a message carries them — goes in a last line "ALREADY TOLD (repeat only if they ask to hear it again):" with each item AND its answer in a few words (the decision, the number) — never the names alone: the person may not have read that message, and a name alone can't be told again. Right below it, the instruction: "this section is only delivered when the work STOPS for good: in the summary of the final message of the turn that waits for the person, together with what you do, as work in the summary's blocks — what got built, found, decided, not done and why — never the person's words quoted back nor 'you asked X → done'. Never at the start of a chat, nor in a CONTINUE handoff (then it rolls into the next prompt). It's told ONCE: it opens that message, and nothing in it is said again in the rest of the message, nor the rest in it; once told, it's never repeated — not in a later reply, not after another restart". With WAIT, the file goes WITHOUT that section: the report goes in your final message (step 3). Then, what to read first and what to do next. No key, password or token in the text: the file stays on disk and syncs through the cloud.`,
  `   The file's 1st line is only the mark: \`CONTINUE\` if there's still a decided item that doesn't depend on the person — the default, even with a report to make (the report is merged into WHAT'S ALREADY DONE and reaches them when the work stops for good; the mod clears the conversation and pastes the prompt),`,
  `   or \`WAIT\` only if the next step depends on the person alone (their choice, something only they can do, an irreversible action, a change of direction), if the decided list ran out, or if they asked to STOP in this chat ("I'll stop now", "stop here", "I'll pick it up later") — a request to stop is WAIT, even with items ahead: then the mod does NOT clear, and they paste it with ${HANDOFF_CMD} whenever they want.`,
  `3. End the turn. With CONTINUE, the final message is ONE line only ("Handoff saved; the chat restarts on its own."): no summary, no prompt, no new-chat line — the mod clears the conversation right after and nobody reads it; the report goes in the prompt's WHAT'S ALREADY DONE section. This overrides any summary rule in the project. ` + (atEnd ? END_WAIT : `If the mark is WAIT, THIS is the message that stops for good: its summary carries the whole report — the WHAT'S ALREADY DONE section this chat's prompt had, merged with what this chat did and found, with no split by chat — written as the work done, in the summary's blocks, never the person's requests quoted back with an answer under each; the report opens the message, and nothing in it is said again in the rest of the message, nor the rest in it; then the last line tells them to open a new chat and say just *continue* — WITHOUT a prompt block to paste (the next step is already in the state file, step 1, and the new chat gets it on its own) and without mentioning the ${HANDOFF_CMD} command.`),
].join('\n')
export const REQUEST = request('The context reached the handoff limit.')
export const REQUEST_AT_END = request("The context went past the handoff limit, and the turn was about to end. What your last message told the person goes along in the WHAT'S ALREADY DONE section with CONTINUE; with WAIT it already reached them and is not repeated.", true)
const PERSON_REQUEST = request(`The person asked for a handoff to a new chat (${HANDOFF_CMD}).`)

export const paste = (path: string) => `continue (the handoff is in \`${path}\`: read it first)`
export const REPORT = `[new-chat] Before you stop: this chat was restarted on its own, and the person never read the WHAT'S ALREADY DONE section that opened it (it stayed in ${FILE_NAME}, never shown to them). This final message is the first they read since then, so its summary carries EACH item of that section in full — what was built, what was found with the number (research or an analysis whose result went only into a file and no message showed: read that part of the file and tell it item by item), what was done about each request of theirs (as work in the blocks, never their words quoted back) — merged with what this chat did, each item said once in the whole message, in the person's language. If the message you just wrote already does that, reply only "✓"; otherwise write now only what it's missing, as a continuation of that summary: start straight on the first missing item, with no opening line saying something was missing, left out or forgotten, and repeat nothing the message already said.`

export const REPORT_BEFORE = `[new-chat] Your closing message comes next, and it's the first the person reads since this chat restarted on its own: they never read the WHAT'S ALREADY DONE section that opened it (it stayed in ${FILE_NAME}, never shown to them). So that ONE message carries EACH item of that section in full — what was built, what was found with the number (research or an analysis whose result went only into a file and no message showed: read that part of the file and tell it item by item), what was done about each request of theirs (as work in the blocks, never their words quoted back) — merged with what this chat did, with no split by chat, in the person's language. The report opens the message, and nothing in it is said again in the rest of the message, nor the rest in it. Don't leave part of it for a second message, and don't mention this reminder. It's told once: no later reply in this chat, nor a chat restarted after it, tells it again.`

export const REPORT_EARLY = `[new-chat] The WHAT'S ALREADY DONE section of that handoff was never shown to the person. When the work stops for them, your ONE final message opens with it — each item in full, findings with their numbers, what was done about each of their requests — merged with this chat's work, each item said once. Never in a second message after it.`

const words = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z]{5,}|\d{2,}/g) ?? []
export function covers(reportText: string, message: string) {
  const sec = reportText.split(/^#+ /m).find((b) => /^(WHAT'?S ALREADY DONE|O QUE J[AÁ] FOI FEITO)/i.test(b)) ?? reportText
  const items = sec.split('\n').filter((l) => /^\s*(?:[-*]|\d+\.)\s+\S/.test(l)).map((l) => [...new Set(words(l))]).filter((w) => w.length >= 3)
  if (!items.length || !message) return false
  const has = new Set(words(message))
  const ok = items.filter((w) => w.filter((x) => has.has(x)).length / w.length >= 0.3).length
  return ok / items.length >= 0.7
}

async function told($: EngineInterface, reportText: string) {
  try {
    const rows = await $.session.messages()
    return rows.some((row) => row?.role === 'assistant' && covers(reportText, row.text ?? ''))
  } catch {
    return false
  }
}
export const LONG = 15
export const review = (since: number) => `[lessons] Before your closing message: this turn was long, and long turns are where a summary forgets things. Build it from these lists, not from memory: (1) the commits of this turn — \`git log --since="${new Date(since).toISOString()}" --format=%s\` in each repository you touched; (2) every message the person sent in this turn, the ones that arrived while you worked included, and what each asked for; (3) the WHAT'S ALREADY DONE section, if this chat opened with one. A triage or analysis of a collection is told item by item, each with its verdict and reason — never "triaged, N went in, details in the file". Each item becomes a line in the summary's blocks — what got built · what was found, with the number · the decisions · what couldn't be done, and why · what's still unproven · the next step —, merged by subject and said once. Tell the work done: never the person's words quoted back, nor "you asked X → done"; a question of theirs gets its answer in the block where it fits. Asked to hear again what an earlier turn did? Tell it in full, the answers included, even what that message already said. Write it in the person's language, in ONE message; don't mention this reminder.`

let phase: 'free' | 'request' | 'ready' | 'failed' | 'cancelled' = 'free'
let requestedAt = 0

let forced = false

let warned = false

let report = ''

let openIt = ''

let calls = 0
let reviewed = false

let noFile = 0
let lastEnd = 0

let inTurn = false

let limitsAt = 0

let version = ''
let tokens: number | undefined

let started = 0

let fromPerson = 0

let tasks = 0
let warnedTasks = false

const APP_EVENT = /^\s*<[a-z]+(?:-[a-z]+)*-(?:event|notification)>/

let talked = false

let startedAt = 0

const WINDOW_MS = 30 * 60_000

let scheduled = false

let project = false
const IN_PROJECTS = /<wake\b/

const FOLDERS = { plugin: 'lessons', key: 'folders' } as const
const HANDOFF = { plugin: 'lessons', key: 'handoff' } as const
const PANEL = { plugin: 'lessons', key: 'panel' } as const
const PANE = 'new-chat'
const inK = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${Math.round(n)} tok`)

const save = ($: EngineInterface) =>
  $.state.set(HANDOFF, { phase: phase, requestedAt: requestedAt, forced: forced, startedAt: startedAt, talked: talked, scheduled: scheduled, report: report, openIt: openIt, project: project }).catch(() => {})

function schedule($: EngineInterface, turn: number) {
  scheduled = true
  $.clock.after(1500, () => void handOff($, turn).catch(err => failed($, err)))
}

async function seenFolders($: EngineInterface) {
  const now = [await $.session.root().catch(() => ''), await $.session.cwd().catch(() => '')].filter(Boolean)

  const seenOnes: string[] = (await $.state.get(FOLDERS).catch(() => undefined))?.value
    ?? (await $.state.get({ plugin: 'lessons', key: 'pastas' } as any).catch(() => undefined))?.value ?? []
  const all = [...new Set([...now, ...seenOnes])].slice(0, 12)
  if (all.some(p => !seenOnes.includes(p))) await $.state.set(FOLDERS, all).catch(() => {})
  return all
}

function failed($: EngineInterface, error: unknown) {
  phase = 'failed'
  forced = false
  scheduled = false
  void save($)
  $.ui.log(`the handoff failed: ${String(error)}`, { to: 'debug' })
  $.ui.toast(`The handoff failed (${String(error).slice(0, 120)}); I did NOT clear. ${HANDOFF_CMD} tries again`, {
    timeoutMs: 15_000,
  })
}

async function turnFile($: EngineInterface) {
  const since = startedAt || (await $.clock.now()) - WINDOW_MS
  return readFile($, since)
}

let measured: Pick<NewChatPanel, 'limits' | 'cost' | 'parts' | 'newChat' | 'memory'> = {}

const NAMES: Record<string, string> = {
  Messages: 'conversation',
  'System prompt': 'system prompt',
  'System tools': 'tools',
  'MCP tools': 'MCP tools',
  'Custom agents': 'agents',
  'Memory files': 'memory (CLAUDE.md)',
  Skills: 'skills',
  'Slash commands': 'commands',
}

async function measure($: EngineInterface) {
  const u = await $.session.usage({ breakdown: 'summary' })
  measured = { ...measured, cost: u.cost?.usd ?? null }
  await saveLimits($, u.rateLimits ?? [])
  const b = u.context.breakdown
  if (b) {
    const used = b.categories.filter(c => c.kind === 'used' && c.tokens > 0).sort((x, y) => y.tokens - x.tokens)
    const conversation = used.filter(c => c.name === 'Messages').reduce((s, c) => s + c.tokens, 0)
    const m = [...b.memoryFiles].sort((x, y) => y.tokens - x.tokens)[0]
    measured = {
      ...measured,
      parts: used.slice(0, 5).map(c => ({ name: NAMES[c.name] ?? c.name, tokens: c.tokens })),
      newChat: used.reduce((s, c) => s + c.tokens, 0) - conversation,
      memory: m ? { file: m.path.replaceAll('\\', '/').split('/').slice(-2).join('/'), tokens: m.tokens } : null,
    }
  }
}

async function saveLimits($: EngineInterface, measuredOnes: { kind: string; percentUsed: number; resetsAt?: string | null }[]) {
  const limits = measuredOnes.map(l => ({
    window: l.kind,
    pct: l.percentUsed,
    resetsAtMs: l.resetsAt ? Date.parse(l.resetsAt) || null : null,
  }))
  if (!limits.length) return
  measured = { ...measured, limits: limits }
  limitsAt = await $.clock.now()
  const home = (await $.env.get('USERPROFILE').catch(() => undefined)) || (await $.env.get('HOME').catch(() => undefined))
  if (!home) return
  const file: Record<string, unknown> = { savedAt: limitsAt }
  for (const l of limits) file[l.window] = { pct: l.pct, resetsAt: l.resetsAtMs ? Math.round(l.resetsAtMs / 1000) : undefined }
  await $.fs.write(`${home.replaceAll('\\', '/')}/.claude/lessons/limits.json`, JSON.stringify(file)).catch(() => {})
}

async function readLimits($: EngineInterface) {
  const home = (await $.env.get('USERPROFILE').catch(() => undefined)) || (await $.env.get('HOME').catch(() => undefined))
  if (!home) return
  const file = JSON.parse(await $.fs.read(`${home.replaceAll('\\', '/')}/.claude/lessons/limits.json`))
  if (typeof file.savedAt !== 'number' || file.savedAt <= limitsAt) return
  const limits = Object.entries(file)
    .filter(([, l]) => l && typeof l === 'object' && typeof (l as { pct?: unknown }).pct === 'number')
    .map(([window, l]) => {
      const { pct, resetsAt: back } = l as { pct: number; resetsAt?: number }
      return { window: window, pct, resetsAtMs: back ? back * 1000 : null }
    })
  if (limits.length) (measured = { ...measured, limits: limits }), (limitsAt = file.savedAt)
}

const SHORT_WINDOWS: Record<string, string> = { five_hour: '5h', seven_day: 'wk' }
function limitsInBar(now: number) {
  return (measured.limits ?? [])
    .filter(l => SHORT_WINDOWS[l.window])
    .map(l => `${SHORT_WINDOWS[l.window]} ${l.resetsAtMs && l.resetsAtMs <= now ? 0 : Math.round(l.pct)}%`)
}

async function show($: EngineInterface) {
  const now = await $.clock.now()

  void $.state.set(PANEL, { tokens: tokens ?? null, lastEnd: lastEnd, inTurn: inTurn, nowAt: now, limit: LIMIT, ...measured }).catch(() => {})

  const k = `ctx ${tokens === undefined ? '?' : `${Math.round(tokens / 1000)}k`}`
  const remaining = Math.ceil((CACHE_MS - (now - lastEnd)) / 60_000)
  const parts = inTurn
    ? ['cache live', k]
    : lastEnd === 0
      ? [k]
      : remaining > 0
        ? [`cache ${remaining}min`, k]
        : ['cache expired', k]
  const bar = [...parts, ...limitsInBar(now)].join(' · ')

  $.ui.status(version ? `${bar} · v${version}` : bar)
}

async function update($: EngineInterface) {
  const t = (await $.session.usage()).context.tokens
  if (typeof t === 'number') tokens = t
  await readLimits($).catch(() => {})
  await show($)
}

async function markRequest($: EngineInterface) {
  phase = 'request'

  report = ''
  forced = false
  noFile = 0
  requestedAt = await $.clock.now()
  await save($)
  $.ui.toast('Asking for the state to open a new chat')
}

async function ask($: EngineInterface) {
  phase = 'request'
  noFile = 0
  requestedAt = await $.clock.now()
  await save($)
  $.ui.toast('Asking for the state to open a new chat')
  void $.prompt.submit({ text: PERSON_REQUEST }).catch(err => failed($, err))
}

async function readFile($: EngineInterface, since = requestedAt, fromPrevious = false) {
  if (!fromPrevious) since = Math.max(since, (await $.session.usage()).startedAt ?? 0)
  const folders = await seenFolders($)
  let path = ''
  let st: { mtimeMs: number } | undefined
  for (const folder of folders) {
    const c = `${folder}/${FILE_NAME}`
    const s = await $.fs.stat(c).catch(() => undefined)
    if (s && (!st || s.mtimeMs > st.mtimeMs)) (st = s), (path = c)
  }
  if (!st || st.mtimeMs < since) return undefined
  const lines = (await $.fs.read(path)).trim().split('\n')
  const mark = (lines[0] ?? '').replace(/[^A-Za-z]/g, '').toUpperCase()
  if (mark === 'USED' || mark === 'USADO') return undefined
  const hasMark = ['CONTINUE', 'CONTINUAR', 'WAIT', 'ESPERAR'].includes(mark)
  const text = (hasMark ? lines.slice(1) : lines).join('\n').trim()
  return text ? { wait: mark === 'WAIT' || mark === 'ESPERAR', text: text, filePath: path } : undefined
}

const markUsed = ($: EngineInterface, file: { text: string; filePath: string }) =>
  $.fs.write(file.filePath, `USED\n${file.text}\n`).catch(() => {})

function postpone($: EngineInterface) {
  phase = 'free'
  forced = false
  noFile = 0
  scheduled = false
  void save($)
  $.ui.toast('You sent another message, so the chat switch waits: it happens at the end of the reply to it', {
    timeoutMs: 10_000,
  })
}

function waitForTasks($: EngineInterface) {
  if (warnedTasks) return
  warnedTasks = true
  $.ui.toast(`A background task is still running, so the chat switch waits for it to finish (${HANDOFF_CMD} switches now)`, {
    timeoutMs: 10_000,
  })
}

function followed($: EngineInterface, turn: number) {
  if (started === turn) return false
  if (fromPerson > turn) postpone($)
  return true
}

async function handOff($: EngineInterface, turn: number, tried = false) {
  if (followed($, turn)) return
  const file = await readFile($)
  if (followed($, turn)) return

  if (!file && !tried) return void $.clock.after(3_000, () => void handOff($, turn, true).catch(err => failed($, err)))

  scheduled = false
  if (!file) {
    if (++noFile < 2) return void save($)
    phase = 'failed'
    forced = false
    void save($)
    $.ui.toast(`${FILE_NAME} wasn't written; I did NOT clear the conversation`, { timeoutMs: 10_000 })
    return
  }
  noFile = 0
  if (file.wait && !forced) {
    phase = 'ready'
    void save($)

    void show($).catch(() => {})
    return
  }
  phase = 'free'
  forced = false
  warned = false
  lastEnd = 0
  tokens = undefined
  talked = false
  await save($)
  await $.command.run({ command: 'clear' })
  report = /WHAT'?S ALREADY DONE|O QUE J[AÁ] FOI FEITO/i.test(file.text) ? file.text.slice(0, 12_000) : ''
  openIt = file.text
  await save($)
  await markUsed($, file)
  await $.prompt.submit({ text: paste(file.filePath), asUser: true })
}

async function panel($: EngineInterface) {
  await measure($).catch(() => {})
  await show($).catch(() => {})
  await $.ui.open({ id: PANE, title: 'Pass the baton' })
  return { text: 'panel open.' }
}

async function handOffNow($: EngineInterface) {
  if (project) return { text: "a Claude Projects thread doesn't restart with /clear: ask Claude to hand this task off to a new thread." }

  if (!talked && phase !== 'ready' && phase !== 'request') {
    const file = await readFile($, 0, true)
    if (!file) return { text: `this chat has no conversation yet, and there's no ready prompt in ${FILE_NAME}. Nothing to hand off.` }
    openIt = file.text
    await save($)
    await markUsed($, file)
    $.clock.after(500, () => void $.prompt.submit({ text: paste(file.filePath), asUser: true }).catch(() => {}))
    return { text: 'pasting the prompt the previous chat left ready.' }
  }
  forced = true

  if (phase === 'failed' && (await turnFile($))) phase = 'ready'
  if (phase === 'ready') {
    phase = 'request'
    await save($)
    const turn = started
    $.clock.after(500, () => void handOff($, turn).catch(err => failed($, err)))
    return { text: 'clearing the conversation and pasting the ready prompt.' }
  }
  if (phase === 'request') return { text: 'the handoff was already requested; when the turn ends, the conversation restarts.' }
  phase = 'request'
  $.clock.after(500, () => void ask($).catch(err => failed($, err)))
  return { text: "I'll ask the agent for the state; once it's saved, the conversation restarts." }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const n = Number(await $.env.get('NEW_CHAT_LIMIT').catch(() => undefined))
    if (n > 0) LIMIT = n
    if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT').catch(() => undefined)) === 'remote_projects') project = true
    await seenFolders($)
    version = await $.fs
      .read(`${$.plugin.root}/.claude-plugin/plugin.json`)
      .then(t => String(JSON.parse(t).version ?? ''), () => '')

    const wasSaved = (await $.state.get(HANDOFF).catch(() => undefined))?.value
    if (wasSaved) {
      ;({ phase: phase, requestedAt: requestedAt, forced: forced, startedAt: startedAt, talked: talked } = wasSaved)
      report = typeof wasSaved.report === 'string' ? wasSaved.report : ''
      openIt = typeof wasSaved.openIt === 'string' ? wasSaved.openIt : ''
      if (wasSaved.project) project = true
      if (wasSaved.scheduled && phase === 'request') {
        $.ui.log('reload after the end of the turn; resuming the handoff', { to: 'debug' })
        schedule($, started)
      }
    }
    const commands: typeof otherCommands = [
      { name: 'context-panel', description: 'Context up to the limit, cache, plan limits and handoff (lessons)', immediate: true },
      ...otherCommands,
    ]
    if (REGISTER)
      commands.unshift({ name: 'new-chat', description: 'Saves the state, clears the conversation and restarts in a new chat' })

    for (const c of commands) await $.command.register(c).catch(err => $.ui.log(`/${c.name} not registered: ${err}`, { to: 'debug' }))

    await readLimits($).catch(() => {})

    $.clock.every(30_000, () => void update($).catch(() => {}))
    void show($).catch(() => {})
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await saveLimits($, e.rateLimits).catch(() => {})
    if (typeof e.context.tokens === 'number') tokens = e.context.tokens
    void show($).catch(() => {})
    return next(e)
  })

  on('command.run', { command: 'context-panel' }, panel)
  on('command.run', { command: 'lessons:context-panel' }, panel)

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const p = (await $.state.get(PANEL)).value
    const phase = (await $.state.get(HANDOFF)).value?.phase ?? 'free'
    const limit = p?.limit ?? LIMIT
    const t = p?.tokens ?? null
    const now = p?.nowAt ?? 0
    const lines: { text: string; color?: string; erased?: boolean }[] = []
    const band = (part: number) => {
      const full = Math.round(Math.min(1, Math.max(0, part)) * 20)
      return `${'█'.repeat(full)}${'░'.repeat(20 - full)}`
    }
    if (t === null) lines.push({ text: 'context: not measured yet (shows up at the end of the first turn)', erased: true })
    else {
      const part = Math.min(1, t / limit)
      lines.push({
        text: `context ${band(part)} ${inK(t)} of ${inK(limit)} (${Math.round(part * 100)}%)`,
        color: part >= 0.9 ? 'error' : part >= 0.7 ? 'warning' : 'success',
      })
    }
    for (const c of p?.parts ?? []) lines.push({ text: `  ${c.name}: ${inK(c.tokens)}`, erased: true })
    if (typeof p?.newChat === 'number') lines.push({ text: `a new chat would start at ~${inK(p.newChat)} (everything but the conversation)` })
    if (p?.memory) lines.push({ text: `biggest memory: ${p.memory.file}, ${inK(p.memory.tokens)}`, erased: true })
    if (p?.inTurn) lines.push({ text: 'cache: in use (the turn is running)' })
    else if (!p?.lastEnd) lines.push({ text: 'cache: no turn has ended yet', erased: true })
    else {
      const remaining = Math.ceil((CACHE_MS - (now - p.lastEnd)) / 60_000)
      lines.push(remaining > 0 ? { text: `cache: ${remaining} min` } : { text: 'cache expired: a new chat is cheaper', color: 'warning' })
    }
    const WINDOWS: Record<string, string> = { five_hour: '5-hour', seven_day: 'week', spend_limit: 'spend' }
    for (const l of p?.limits ?? []) {
      const missing = l.resetsAtMs ? l.resetsAtMs - now : 0
      const resets = missing > 0 ? ` · resets in ${Math.floor(missing / 3_600_000)} h ${Math.floor((missing % 3_600_000) / 60_000)} min` : ''
      lines.push({
        text: `${(WINDOWS[l.window] ?? l.window).padEnd(10)} ${band(l.pct / 100)} ${Math.round(l.pct)}%${resets}`,
        color: l.pct >= 95 ? 'error' : l.pct >= 80 ? 'warning' : undefined,
      })
    }
    if (typeof p?.cost === 'number')
      lines.push({ text: `this chat's cost: $${p.cost.toFixed(2)} (API price; on a subscription, it comes out of the limit)` })
    const PHASES = {
      free: 'no handoff in progress',
      request: 'requested: waiting for the agent to write the file',
      ready: 'ready (WAIT): open a new chat and say continue',
      failed: `failed: ${HANDOFF_CMD} tries again`,
      cancelled: `canceled (Esc): ${HANDOFF_CMD} whenever you want`,
    }
    lines.push({ text: `handoff: ${PHASES[phase]}`, erased: phase === 'free' })
    if (version) lines.push({ text: `plugin version: ${version}`, erased: true })
    return h(Box, { flexDirection: 'column' }, ...lines.map(l => h(Text, { color: l.color, dimColor: l.erased }, l.text))) as RenderElement
  })

  on('command.run', { command: 'new-chat' }, handOffNow)
  on('command.run', { command: 'lessons:new-chat' }, handOffNow)

  on('tool.call', async ($, e, next) => {
    let r = await next(e)
    if (!project && /^mcp__hearthbot__/.test(String(e.tool))) (project = true), void save($)
    if (project) return r
    if (!e.agentId) calls++
    if (!e.agentId && openIt && !('deny' in r)) {
      const didRead = JSON.stringify(e).includes(FILE_NAME)
      const text = openIt
      openIt = ''
      void save($)
      if (!didRead) r = { ...r, context: [...(r.context ?? []), `[new-chat] The handoff this chat opened with (${FILE_NAME}), which you haven't read yet:\n${text}`] }
      if (report) r = { ...r, context: [...(r.context ?? []), REPORT_EARLY] }
    }
    if (e.agentId || (phase !== 'free' && phase !== 'ready') || 'deny' in r) return r
    const t = (await $.session.usage()).context.tokens ?? 0
    if (t < LIMIT && !tasks && /wrap_up$/.test(String(e.tool))) {
      const extra: string[] = []
      if (calls >= LONG && !reviewed) (reviewed = true), extra.push(review(startedAt || (await $.clock.now())))
      if (report) {
        extra.push(`${REPORT_BEFORE}\n\nThe prompt that opened this chat (a compaction may have taken it out of your context):\n${report}`)
        report = ''
        await save($)
      }
      if (extra.length > 0) return { ...r, context: [...(r.context ?? []), ...extra] }
    }
    if (t < LIMIT + GRACE) return r
    await markRequest($)
    return { ...r, context: [...(r.context ?? []), REQUEST] }
  })

  on('classic.Stop', async ($, e, next) => {
    const r = await next(e)
    if (project) return r
    tasks = e.background_tasks?.length ?? 0
    if (!tasks) warnedTasks = false
    if ((phase !== 'free' && phase !== 'ready') || r.block) return r
    if (((await $.session.usage()).context.tokens ?? 0) < LIMIT) {

      if (!report || tasks || e.stop_hook_active) return r
      const last = String((e as { last_assistant_message?: unknown }).last_assistant_message ?? '')

      if (covers(report, last) || (await told($, report))) return ((report = ''), await save($), r)
      const text = report
      report = ''
      await save($)
      return { ...r, block: `${REPORT}

The prompt that opened this chat (a compaction may have taken it out of your context):
${text}` }
    }
    if (tasks && !forced) return (waitForTasks($), r)
    await markRequest($)
    return { ...r, block: REQUEST_AT_END }
  })

  on('command.run', async ($, e, next) => {
    const r = await next(e)

    if (e.command === 'clear') (talked = false), (report = ''), (openIt = ''), void save($)
    return r
  })

  on('turn.start', async ($, e, next) => {
    started++
    if (IN_PROJECTS.test(e.text ?? '')) project = true
    tasks = 0
    calls = 0
    reviewed = false

    if (!APP_EVENT.test(e.text ?? '')) fromPerson = started
    inTurn = true
    void show($).catch(() => {})
    startedAt = await $.clock.now()
    await seenFolders($).catch(() => {})
    talked = true

    scheduled = false
    await save($)
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const r = await next(e)
    if (e.agentId) return r
    talked = true
    inTurn = false
    lastEnd = await $.clock.now()
    tokens = (await $.session.usage()).context.tokens
    void measure($).then(() => show($)).catch(() => {})
    if (project) return (await save($), r)

    if (e.isAborted) {
      if (phase === 'request') {
        phase = 'cancelled'
        forced = false
        await save($)
        $.ui.toast(`Handoff canceled (Esc). I won't clear the conversation; ${HANDOFF_CMD} whenever you want`, { timeoutMs: 10_000 })
      }
      return r
    }

    if ((tokens ?? 0) < LIMIT) {
      warned = false
      if (phase === 'failed' || phase === 'cancelled') phase = 'free'
    }

    if (phase === 'request' && tasks && !forced) {
      phase = 'free'
      waitForTasks($)
    } else if (phase === 'request') schedule($, started)

    else if (phase === 'free' && !tasks && (tokens ?? 0) >= LIMIT && (await turnFile($))) {
      phase = 'request'
      requestedAt = startedAt || (await $.clock.now()) - WINDOW_MS
      noFile = 0
      schedule($, started)
    }

    else if (phase === 'free' && !tasks && (tokens ?? 0) >= LIMIT && !warned) {
      warned = true
      $.ui.toast(
        `Context over ${Math.round(LIMIT / 1000)}k; the next piece of work asks for the handoff on its own, or ${HANDOFF_CMD} now`,
        { timeoutMs: 10_000 },
      )
    }
    await save($)
    return r
  })
}
