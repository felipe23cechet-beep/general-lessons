import type { Register } from 'claude-code'
import { register as newChat, otherCommands } from './new-chat.ts'
import { COMMAND as idea, hooks as ideas } from './ideas.ts'
import { COMMAND as budget, hooks as budgetHooks } from './budget.ts'
import { COMMAND as reflectCmd, hooks as reflect } from './reflect.ts'
import { hooks as trail } from './trail.ts'

export const register: Register = (on, options) => {
  otherCommands.push(idea, budget, reflectCmd)
  newChat(on, options)
  ideas(on)
  budgetHooks(on)
  reflect(on, options)
  trail(on)
}
