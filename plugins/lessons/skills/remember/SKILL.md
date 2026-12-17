---
name: remember
description: Saves a lesson you dictate right now — what happened and the rule to keep — to your own lessons
argument-hint: "<what happened, and what to do next time>"
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "remember" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)
- what the person typed: $ARGUMENTS

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
