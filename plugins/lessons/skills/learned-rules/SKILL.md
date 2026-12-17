---
name: learned-rules
description: Rules found in your corrections, and where they went; pause stops the check
disable-model-invocation: true
---

Call the lessons server's get_plugin_steps tool with name "learned-rules" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
