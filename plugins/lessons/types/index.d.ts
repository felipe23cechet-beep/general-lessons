export type NewChatFolders = string[]

export type NewChatHandoff = {
  phase: 'free' | 'request' | 'ready' | 'failed' | 'cancelled'
  requestedAt: number
  forced: boolean
  startedAt: number
  talked: boolean

  scheduled: boolean

  report?: string

  openIt?: string

  project?: boolean
}

export type NewChatPanel = {
  tokens: number | null
  lastEnd: number

  inTurn?: boolean
  nowAt: number
  limit: number

  limits?: { window: string; pct: number; resetsAtMs: number | null }[]

  cost?: number | null

  parts?: { name: string; tokens: number }[]

  newChat?: number | null
  memory?: { file: string; tokens: number } | null
}
declare module 'claude-code' {
  interface PluginState {
    'lessons': { pending: Learning[]; savedThisSession: SavedRule[]; folders: NewChatFolders; handoff: NewChatHandoff; panel: NewChatPanel }
  }
}

export type Learning = {
  id: string

  rule: string
  scope: 'global' | 'project'

  project: string

  count: number
  firstAt: number
  lastAt: number

  status: 'pending' | 'saved' | 'skipped' | 'undone'
  confidence: number

  session?: string
}

export type SavedRule = { id: string; rule: string; scope: 'global' | 'project'; project: string; path: string; session?: string; hidden?: boolean }

export type ReflectState = {

  pending: Learning[]

  savedThisSession: SavedRule[]
}
