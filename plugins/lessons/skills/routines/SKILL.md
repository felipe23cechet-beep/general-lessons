---
name: routines
description: Routines that run on their own every so often (read-only, with a spending cap) — list, create, remove, or run one now
argument-hint: "[what to do and how often | remove <name> | now <name>]"
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "routines" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- what the person typed: $ARGUMENTS

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
