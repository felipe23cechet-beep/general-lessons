---
name: spending
description: Where your usage went in the last days, in dollars; [days] (default 7) and here = this project only. Only works in a Claude Code chat outside Claude Projects, on your computer (the desktop app, your code editor or the terminal)
disable-model-invocation: true
---

Call the lessons server's get_plugin_steps tool with name "spending" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"spending"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
