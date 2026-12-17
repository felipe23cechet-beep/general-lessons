---
name: idea
description: Saves an idea to the project's IDEAS.md without stopping Claude; alone, shows them all (waiting, then done)
disable-model-invocation: true
---

Call the lessons server's get_plugin_steps tool with name "idea" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
