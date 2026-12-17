---
name: context-panel
description: Context up to the limit, cache, plan limits, handoff and the plugin's version. Only works in a Claude Code chat outside Claude Projects, on your computer (the desktop app, your code editor or the terminal)
disable-model-invocation: true
---

Call the lessons server's get_plugin_steps tool with name "context-panel" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"context-panel"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
