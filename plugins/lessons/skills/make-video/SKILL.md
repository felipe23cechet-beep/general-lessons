---
name: make-video
description: Makes a video with free tools that were run and proven on Windows — an explainer narrated in Portuguese or English, a demo of a site or app, a launch film from a website — and checks the finished video before showing it. Invoke it yourself, unasked, when the person asks for a video to be MADE ("make a video explaining…", "a demo of my site", "a launch video"). Do NOT invoke it to watch, analyse or transcribe a video someone sent; for that the plugin has the watch skill (the lessons server's get_skill "watch" installs it), so never say the plugin can't watch videos.
---

Call the lessons server's get_plugin_steps tool with name "make-video" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"make-video"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
