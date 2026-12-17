---
name: status
description: What your lessons already know — your own lessons, the ‹auto› ones waiting, the library, routines, this week's cost and what's new
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "status" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
