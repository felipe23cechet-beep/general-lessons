---
name: make-video
description: Makes a video with free tools that were run and proven on Windows — an explainer narrated in Portuguese or English, a demo of a site or app, a launch film from a website — and checks the finished video before showing it. Invoke it yourself, unasked, when the person asks for a video to be MADE ("make a video explaining…", "a demo of my site", "a launch video"). Do NOT invoke it to watch or analyse a video someone sent.
---

Call the lessons server's get_plugin_steps tool with name "make-video" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
