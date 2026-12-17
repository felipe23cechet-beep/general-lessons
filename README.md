# General Lessons for Claude Code

Lessons from real Claude Code projects, by subscription. Claude looks up the one that fits what you're doing, so it doesn't repeat mistakes other people already paid for. The plugin also starts a fresh chat at 200k tokens with a note so the work carries on, stops a commit that has a password or key in it, checks pages at phone size, and turns your corrections into lessons of your own.

**It needs a subscription.** Without one, the plugin installs but stays off. Subscribe, or start a 7-day free trial, at https://plugin.generallessons.workers.dev

## Install

1. Paste the install prompt from your purchase email into any Claude Code chat, once. It links your Claude account to your subscription.
2. On claude.ai, open **Customize > Plugins**, select **Add > Add marketplace**, and paste `felipe23cechet-beep/general-lessons`. Then add **General Lessons** from the list.

That's it. Claude Code loads it on every computer signed in to your Claude account, in cloud sessions, and in every Claude Projects thread. In the cloud, the environment has to allow `plugin.generallessons.workers.dev`; Claude asks you the first time it's missing.

## What it runs, sends and fetches

- **Hooks** (Node.js scripts in `scripts/` and `templates/hooks/`) run at the start of each chat, when you send a message, around tool calls and at the end of a reply. They work on files on your machine: your project's notes, your own lessons, the chat's log for its size.
- **The lessons server** (`plugin.generallessons.workers.dev`) gets: a short description of the situation, in Claude's words, when Claude looks up a lesson; your subscription key or a scrambled code (sha256) of your Claude account ID; a random machine ID. Your code, files and chats aren't sent. The description is used to find lessons and isn't stored.
- **Learning from your chats** is an option, off until you say yes. When on, the end of a chat is checked by Claude, on your plan, for what cost you the most, and that becomes a lesson of yours, saved on your machine.
- **Updates and the license**: at the start of each chat, the plugin asks the server whether the subscription is active and gets a signed license for the next few days.

Privacy Policy: https://plugin.generallessons.workers.dev/privacy · Terms: https://plugin.generallessons.workers.dev/terms

## Uninstall

Remove it in **Customize > Plugins**, or ask Claude Code: "Uninstall the lessons plugin and leave nothing of it behind". Uninstalling doesn't cancel the subscription.
