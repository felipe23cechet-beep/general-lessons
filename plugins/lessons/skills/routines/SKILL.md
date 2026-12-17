---
name: routines
description: Routines that run on their own every so often (read-only, with a spending cap) — list, create, remove, or run one now
argument-hint: "[what to do and how often | remove <name> | now <name>]"
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "routines" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"routines"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- what the person typed: $ARGUMENTS

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
