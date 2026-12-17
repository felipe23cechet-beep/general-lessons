---
name: build-roadmap
description: The roadmap for a BIG action, in order, before the first file — today, "build a website" (site, landing page, sales page, company site, portfolio). Invoke it yourself, unasked, when the person asks for one of these actions as a whole ("build me a website", "I want a landing page"); each step of the recipe becomes a task-list item. Do NOT invoke it for a tweak to a site that already exists, or for a question.
---

Call the lessons server's get_plugin_steps tool with name "build-roadmap" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"build-roadmap"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
