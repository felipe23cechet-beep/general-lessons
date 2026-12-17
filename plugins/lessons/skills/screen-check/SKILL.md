---
name: screen-check
description: Turns on the plugin's screen check — at the end of every turn that touches .html, .css, .tsx, .jsx, .vue, .svelte or .astro files, it checks contrast and sideways overflow on a phone, and sends the turn back if it finds a problem. Use when the person asks to turn on the screen check, or asks why it isn't running.
---

Call the lessons server's get_plugin_steps tool with name "screen-check" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- plugin data folder: ${CLAUDE_PLUGIN_DATA}

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
