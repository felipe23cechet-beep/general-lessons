---
name: skill-library
description: The skill library — skills that don't load in every chat. See the catalog, move a rarely used skill into it, or bring one back
argument-hint: "[move <name...> | back <name...> | catalog | install] [--project]"
disable-model-invocation: true
allowed-tools: Bash(node:*), Read
---

Call the lessons server's get_plugin_steps tool with name "skill-library" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"skill-library"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- what the person typed: $ARGUMENTS

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
