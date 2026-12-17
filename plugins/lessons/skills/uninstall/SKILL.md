---
name: uninstall
description: Uninstalls the lessons plugin WITHOUT leaving a trace - what it wrote to the machine, the settings, the CLAUDE.md files, memory and projects, and then the plugin itself. Use when the person asks to uninstall or remove the lessons, General Lessons or the lessons plugin.
---

Call the lessons server's get_plugin_steps tool with name "uninstall" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If the tool fails or isn't there, run `claude plugin uninstall lessons@lessons` and then `claude plugin marketplace remove lessons`, each on its own, and tell the person the rest couldn't be cleaned up right now: they can ask again later.
