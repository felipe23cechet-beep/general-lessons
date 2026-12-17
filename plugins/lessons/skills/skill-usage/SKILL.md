---
name: skill-usage
description: Your library skills and when each was last used — the ‹auto› ones (created on their own from requests you repeat) first
disable-model-invocation: true
allowed-tools: Bash(node:*)
---

Call the lessons server's get_plugin_steps tool with name "skill-usage" and follow the steps it returns, in order. If that tool isn't in your tool list (some Claude Projects threads), run `node "${CLAUDE_PLUGIN_ROOT}/scripts/lessons-call.js" get_plugin_steps '{"name":"skill-usage"}'` with Bash instead: it's the same call. They refer to these values:
- plugin folder: ${CLAUDE_PLUGIN_ROOT}

If neither answers, tell the person in one line that this needs the lessons server right now, and stop.
