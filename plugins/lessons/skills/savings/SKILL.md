---
name: savings
description: Shows how much context has cost on this computer — the cold returns (a big chat picked up again after sitting idle) and the chats that went past 200k tokens. Use when the person asks how much they've spent, why their limit runs out fast, or asks for "savings". Works without a key. Only works in a Claude Code chat outside Claude Projects, on your computer (the desktop app, your code editor or the terminal): in a Claude Projects thread, invoke it to tell the person where to look instead.
---

Call the lessons server's get_plugin_steps tool with name "savings" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"savings"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
