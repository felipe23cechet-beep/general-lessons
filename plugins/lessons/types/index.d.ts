export type NewChatFolders = string[]

export type NewChatHandoff = {
  fase: 'livre' | 'pedido' | 'pronto' | 'falhou' | 'cancelado'
  pedidoEm: number
  forcado: boolean
  comecouEm: number
  conversou: boolean

  agendado: boolean

  relatar?: string

  abrir?: string

  projeto?: boolean
}

export type NewChatPanel = {
  tokens: number | null
  ultimoFim: number

  emTurno?: boolean
  agora: number
  limite: number

  limites?: { janela: string; pct: number; zeraEm: number | null }[]

  custo?: number | null

  partes?: { nome: string; tokens: number }[]

  chatNovo?: number | null
  memoria?: { arquivo: string; tokens: number } | null
}
declare module 'claude-code' {
  interface PluginState {
    'lessons': { pending: Learning[]; savedThisSession: SavedRule[]; pastas: NewChatFolders; passagem: NewChatHandoff; painel: NewChatPanel }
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
