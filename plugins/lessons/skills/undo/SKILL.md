---
name: undo
description: Takes back something the plugin did on its own — a lesson you had it forget, two lessons it merged, a skill it created or changed. On its own, it lists what can be taken back
argument-hint: "[<skill> [learned|merge|prune] | lesson <no.>]"
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "undo" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"undo"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)
- what the person typed: $ARGUMENTS

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
