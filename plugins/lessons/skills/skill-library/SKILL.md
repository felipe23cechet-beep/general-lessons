---
name: skill-library
description: The skill library — skills that don't load in every chat. See the catalog, move a rarely used skill into it, or bring one back
argument-hint: "[move <name...> | back <name...> | catalog | install] [--project]"
disable-model-invocation: true
allowed-tools: Bash(node:*), Read
---

Call the lessons server's get_plugin_steps tool with name "skill-library" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- what the person typed: $ARGUMENTS

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
