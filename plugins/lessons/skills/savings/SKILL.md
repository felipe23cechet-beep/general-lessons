---
name: savings
description: Shows how much context has cost on this computer — the cold returns (a big chat picked up again after sitting idle) and the chats that went past 200k tokens. Use when the person asks how much they've spent, why their limit runs out fast, or asks for "savings". Works without a key.
---

Call the lessons server's get_plugin_steps tool with name "savings" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
