---
name: spending
description: Where your usage went in the last days, in dollars; [days] (default 7) and here = this project only
disable-model-invocation: true
---

Call the lessons server's get_plugin_steps tool with name "spending" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
