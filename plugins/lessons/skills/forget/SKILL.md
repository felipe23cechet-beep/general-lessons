---
name: forget
description: Removes a wrong or outdated lesson from your own lessons (it goes to the forgotten ones, and /lessons:undo lesson followed by its number brings it back)
argument-hint: "<lesson number, or part of its title>"
disable-model-invocation: true
allowed-tools: Bash(node:*), Bash(grep:*)
---

Call the lessons server's get_plugin_steps tool with name "forget" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"forget"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)
- what the person typed: $ARGUMENTS

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
