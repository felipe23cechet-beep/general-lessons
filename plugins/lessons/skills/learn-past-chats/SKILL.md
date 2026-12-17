---
name: learn-past-chats
description: Learns now from this project's past chats (the 5 newest, or as many as you say), like the ones from before learning from your chats was on. Runs in the background
argument-hint: "[how many chats, 1 to 20]"
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "learn-past-chats" and follow the steps it returns, in order. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}
- lessons folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)
- what the person typed: $ARGUMENTS

If the tool fails or isn't there, tell the person in one line that this needs the lessons server right now, and stop.
