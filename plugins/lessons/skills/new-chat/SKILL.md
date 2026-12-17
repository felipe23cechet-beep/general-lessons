---
name: new-chat
description: Carries on in a new chat without losing the thread (instead of automatic compaction)
disable-model-invocation: true
---

On a computer, the plugin's mod answers this command before it gets here, without calling the model. Run `node -p "process.env.CLAUDE_CODE_REMOTE||''"` first.

- Empty: the mod didn't load on this computer. Tell the person, in one line, to close and reopen Claude Code (in the app, the whole app) and try again. Do nothing else.
- `true`, and you have the `mcp__hearthbot__message_coordinator` tool (a Claude Projects thread): move the work to a new thread, in at most 4 tool calls and without rereading anything:
  1. Write the handoff file under `/mnt/project-files/handoffs/` (named for the date and the task). It opens with WHAT'S ALREADY DONE: one line per item done or found, with the number; what was tried and failed, and why. Then the person's requests, quoted word for word, each with what was done or "not yet"; the files that matter; the next step. No key, password or token.
  2. message_coordinator, starting with "Thread handoff:" — ask for a new thread that carries on this same task: the task in a sentence, the next step, where the handoff file is, the essentials of what's already done (it takes 2,000 characters), the person's messages from this thread attached (context_message_ids, the latest, up to 8), and ask the coordinator to tell the person in the project's main chat that the work moved, with the new thread's link.
  3. One line to the person: the work goes on in a new thread, and its link comes in the main chat.
  4. set_thread_resolved, and follow what comes back.
- `true` without that tool (a cloud session on claude.ai): write the same handoff file as `.new-chat.md` at the root of the repository you're working in, commit and push it with the session's work, and tell the person in one line to start a new session on that branch and say: "continue from .new-chat.md".
