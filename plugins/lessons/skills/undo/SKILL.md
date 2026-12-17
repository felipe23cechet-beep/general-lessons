---
name: undo
description: Takes back something the plugin did on its own — a lesson you had it forget, two lessons it merged, a skill it created or changed. On its own, it lists what can be taken back
argument-hint: "[<skill> [learned|merge|prune] | lesson <no.>]"
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "undo" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)
- what the person typed: $ARGUMENTS

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
