---
name: learn-this-chat
description: Checks this chat now for a lesson worth keeping (what cost the most in it), the same check that runs on its own when a chat ends — for a Claude Projects thread that stays open, or any chat you want checked now
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "learn-this-chat" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"learn-this-chat"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
