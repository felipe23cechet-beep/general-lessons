<p align="center"><img src="plugins/lessons/icon.png" width="96" height="96" alt=""></p>

<h1 align="center">General Lessons for Claude Code</h1>

<p align="center"><b>Stop correcting Claude Code for the same mistake twice.</b></p>

<p align="center"><a href="https://plugin.generallessons.workers.dev/">Website</a> · <a href="https://plugin.generallessons.workers.dev/trial">7-day free trial</a> · <a href="https://plugin.generallessons.workers.dev/what-it-does">Everything it does</a> · <a href="https://plugin.generallessons.workers.dev/support">Support</a></p>

General Lessons is a Claude Code [plugin](https://plugin.generallessons.workers.dev/what-is-a-plugin) that makes Claude learn from its mistakes. What you correct stays corrected, in every project and on every computer. It also brings 450+ lessons other people paid for the hard way, and every new chat picks up exactly where the last one stopped.

- **450+** lessons, most learned the hard way on real projects. Each one says where it came from and what the mistake cost.
- **2×** is the limit. Correct Claude twice for the same thing and it saves the rule, for that project or for all of them, your call. No third time.
- **7 days** to try it free, with no payment details. If it isn't for you, it switches itself off when the trial ends and gives back what's yours.

**$9/month** (local price at checkout), with a 7-day free trial (no payment details) and a 14-day money-back guarantee. It runs on the paid Claude plan you already have, with no API key.

## What you get

### Correct it once. It stays corrected.

Say "don't do it that way" or "always use X", and the rule is saved right away, in your words. Have to correct the same thing twice, and Claude saves it for that project or for all of them, your call.

The next chat already knows. In any project, on any computer.

<img src="images/correct-once.png" width="680" alt="Example: you tell Claude to always write prices with the cents; the next day, in another project, it does it on its own">

### It learns from what went wrong

When a chat ends, what cost the most in it (a bug that took hours, a fix you had to repeat) becomes one of your own lessons, with what finally worked. And the first chat in each project looks back over your last few chats there too, so it also learns from what happened before you installed it.

And when the same fix keeps failing, Claude stops, steps back and tries a different idea, instead of trying the same thing a fifth time. If it happens again, you're told, so you can steer.

<img src="images/learns.png" width="680" alt="Example: after three failed fixes, Claude steps back, finds the real cause, and saves it as a lesson">

### Mistakes you never have to make

450+ lessons from real projects, each with what the mistake cost. Before Claude decides how to do something (the database, the tests, deleting data, a deploy), it looks up the one that fits.

So it doesn't repeat what someone else already paid for. Only the few lessons that fit come in, right when they're needed.

<img src="images/lessons.png" width="680" alt="Example: asked to delete test users, Claude looks up a lesson first, finds 2 that look like real customers and asks before deleting">

### It remembers where you stopped, on any computer

Each project keeps its own notes: everything you asked for, word for word; what got done; what's left; what was tested and what wasn't. A new chat reads them, so you just type `continue`.

Stop on your desktop, open your laptop, and pick up with the same notes and the same lessons. And a mistake fixed in one project counts in all of them.

Across computers, the project lives on GitHub (or another git host) and your lessons folder in OneDrive or Dropbox.

<img src="images/memory.png" width="680" alt="Example: on the laptop, you type continue and Claude lists what got done on the desktop yesterday and what is next">

### Long chats restart before they get expensive

When a chat reaches 200k tokens (the units Claude usage is measured in) and the task at hand is done, Claude writes a note: what got done, what's next, and your requests word for word. The chat clears, the same as typing `/clear`, and the note goes in as the next message, so the work keeps going even if you walked away.

**29%** less spent, across 98 restarts in our own chats, compared with letting the same chats run on a 1M-token context window (how much Claude can hold in one chat)

<img src="images/long-chats.png" width="680" alt="Example: at 200k tokens, Claude finishes the task, writes a note, and the chat restarts small and carries on">

### Now in the new Claude Projects

Install it once, with a few clicks in the Claude app and one sentence sent in a chat: every thread, in every project, uses the plugin. Each thread sticks to one task and marks itself resolved when it's done, so finished work doesn't pile up, and that's when the plugin learns from it.

When a thread gets past 200k tokens, it hands its task to a fresh thread, with your messages and where it stopped, and the main chat gives you the link. You don't have to do a thing.

<img src="images/projects.png" width="680" alt="Example: a thread past 200k finishes the task, hands the next step to a new thread, and resolves itself">

### The same proven steps, every time

For the jobs that go wrong the same way for everyone, Claude follows a set routine instead of making one up:
- **Research:** official sources first, several of them, never just the first link (it's often an ad).
- **Building a website:** the whole plan with you, in order, before the first file.
- **A hard bug:** make it happen on purpose, then test the possible causes one at a time.
- **A finished screen:** checked on desktop and on a phone, against bugs people already ran into, before it says "done".
- **Money and logins:** a second review, by a reviewer that never saw the code being written.
- **Deleting anything:** count and back up first; what can't be undone waits for your OK.

<img src="images/procedures.png" width="680" alt="Example: asked which email service is cheapest, Claude reads each service's own pricing page instead of blog lists">

### Small things that save a step

- **It finishes the job.** On lower effort settings, Claude Fable sometimes stops with work still left. The plugin has it finish the whole task.
- **Back after a break?** Before your message reaches a big chat you left over an hour ago, the plugin holds it once and tells you what picking up there would cost. One chat like that cost $8.86 at API prices (Anthropic's pay-per-use rates).
- **The right model for the next step.** When it hands you a new chat, it says which model and effort to pick.
- **No keys in git** (the tool that keeps your code's history). Passwords and API keys get caught before they go into a commit.
- **Ideas without interrupting.** `/idea` jots one down while Claude keeps working.

<img src="images/small-things.png" width="680" alt="Example: back to a big chat after three hours, the plugin holds the message once and explains the cost">

## Four lessons, word for word

Picked from the 450+, one per area. This is the whole text, exactly what Claude reads when it's about to make the same mistake.

### Claude's command froze until it timed out: the tool was waiting for someone to type, and nobody would

*Claude Code · Sep 30, 2026*

**What happened:** `npx supabase migration new <name>` sat until the command's time limit. That CLI reads the migration's SQL from stdin when stdin isn't a terminal, and the agent's Bash leaves stdin open and empty: to it, someone was still typing. The file was born empty and the process had to be killed by hand.

**The rule:** in the agent's Bash, a CLI that may read stdin (Supabase's; any that asks "are you sure?") runs with `< /dev/null`: no input, so it goes ahead or fails at once with a readable error. Checked on Supabase with `migration new`, `start`, `stop`, `status` and `test db`. A confirmation prompt (`db push`) is answered with the CLI's own flag, not a closed stdin.

### Claude was blocked from reading the keys file, but the next commit would have published all of them

*Security*

**What happened:** the settings stopped the agent from **reading** secret files and it looked protected, but there was no `.gitignore`. Since the workflow ran `git add -A` on its own, the first commit after the file was created would have published all the keys.

**The rule:** these are **two different problems**, and the commit is the serious one. The `.gitignore` has to exist **before** the first `git add`: run `git check-ignore -v .env.local`, and if it prints nothing, **stop**. If a secret does get into a commit, **replacing the leaked keys is mandatory**. Wiping them from the history isn't enough: they've already been on a remote server. Safety net underneath: a hook blocks `git commit` when what's going in holds keys or passwords in a known format. It doesn't replace the `.gitignore`: keys in a format outside its list get through.

### Every test passed and CI still failed: two promises started together, and the one nobody was waiting for broke it

*Tests · Oct 1, 2026*

**What happened:** a test did `const a = f(); const b = g();` and only then `await expect(a).rejects…; await expect(b).rejects…`. When `b` rejected while the test was still awaiting `a`, nothing handled it: Vitest reported `Unhandled Rejection` and exited 1, "45 passed" in the summary and CI red. It passed on `main` and failed on a docs-only PR with the same code: it depends on which answer arrives first.

**The rule:** a promise that can reject gets handled **the moment it's born**: `await f().catch((e) => e)`, one at a time, or `Promise.allSettled`. Never park a promise in a variable to await after another `await`. CI red with all tests green → search the log for `Unhandled`; `grep -nE "await expect\([a-z]\w*\)\.rejects"` finds the candidates.

### The command "timed out", but the server had already saved it: check what's there before you retry

*APIs and deploys · Sep 6, 2026*

**What happened:** halfway through a script that applied eight changes to a remote service, one came back `Request timed out` and the script stopped. **The server had received it, run it and saved it.** What timed out was the wait for the answer. Running the whole script again would have failed on the next step, which no longer found the text it expected, and one change that worked would have made the whole batch look broken. Worse: on a write that isn't safe to repeat, running it again makes the second charge, the second record, the second email.

**The rule:** after a NETWORK failure on a command that writes, the next step is to **read the state**, never to repeat. Run the checker, list the resource, look up the record, and apply only what's still missing, one at a time. That goes for deploys, migrations, uploads, third-party APIs and anything whose error talks about time, connection or gateway instead of your data.

## Commands

Type these in a Claude Code chat. You don't need any of them, since the lessons work on their own, but they're there when you want them.

### Chats & usage: know when a chat gets expensive

| Command | What it does |
|---|---|
| `/context-panel` | How full this chat is, how much of your plan's limits you've used, and whether it's time for a fresh chat. Works even while Claude is busy, and costs nothing. Only works in Claude Code chats outside Claude Projects, on your computer: the desktop app, your code editor or the terminal. |
| `/spending` | Where your Claude usage went over the last few days, what the plugin saved you next to what it cost, and the one change that would save the most. Works while Claude is busy, and costs nothing. Only works in Claude Code chats outside Claude Projects, on your computer: the desktop app, your code editor or the terminal. Inside a project, **Usage** in **Project settings** shows token use by thread. |
| `/lessons:savings` | What going back to old chats, and letting chats run too long, has cost you on this computer. Only works in Claude Code chats outside Claude Projects, on your computer: the desktop app, your code editor or the terminal. |
| `/lessons:new-chat` | Restart the chat right now, the way it does on its own at 200k tokens: notes first, then a clean chat that carries on from them. |

### Your lessons: teach it, fix it, check on it

| Command | What it does |
|---|---|
| `/lessons:learn-past-chats` | With learning from your chats turned on, every chat already teaches it when it ends. This one goes back over the chats you had before that (the last 5, or however many you say). |
| `/lessons:remember` | Save a lesson you dictate, on the spot. |
| `/lessons:forget` | Drop one of your own lessons that's wrong or out of date. |
| `/lessons:status` | What your lessons know so far, this week's spend, and what's new. |

### Skills & routines: keep every chat light

| Command | What it does |
|---|---|
| `/lessons:skill-library` | Park skills you rarely use so they don't weigh down every chat, and bring them back when you need them. |
| `/lessons:skill-usage` | Your parked skills, and when you last used each one. |
| `/lessons:routines` | Read-only checks that run on a schedule, with a spending cap. |

### Everything else: small things that save a step

| Command | What it does |
|---|---|
| `/idea ` | Jot an idea down without interrupting Claude. `/idea` on its own lists them. |
| `/lessons:screen-check` | Turn on the automatic screen check: after Claude edits a page, it checks contrast and the phone layout before it finishes. |
| `/lessons:undo` | Take back something the plugin did on its own, like a lesson you had it forget. Type it alone to see the list, then again with the item from the list, like `/lessons:undo lesson 12`. |
| `/lessons:uninstall` | Remove the plugin and everything it left behind. |

## How you get it

1. **Subscribe.** Pay by card or PayPal through the secure checkout of Paddle, the company that handles our payments.
2. **Check your inbox.** Right after you pay, you get an email with the install steps, written out click by click.
3. **Add it, then send one sentence.** Add the plugin in the Claude app, in a few clicks, and send the sentence from the email in a new chat. Claude tells you when it's working. After that, it works on every computer signed in to your account, in cloud sessions and in Claude Projects threads. Want it gone later? The same email has a second prompt that removes all of it.

### 1. Add the plugin to your Claude account

You do this once, and it covers your whole account.

1. Open the Claude app on your computer. In the sidebar, select **Customize**, then **Plugins**. Don't use the app? It's the page [claude.ai/customize/plugins](https://claude.ai/customize/plugins).
2. At the top right, select **Add**, then **Add marketplace**, then **Add from a repository**.
3. Under **URL**, paste the address below, pick **general-lessons** if a short list opens, leave **Sync automatically** on, and select **Sync**. The screen tells you to only add what you trust: it says that about anything not made by Anthropic itself.

   ```
   felipe23cechet-beep/general-lessons
   ```

4. **General Lessons** shows up in the list. Select the **+** next to it. Did the plugin's page open? It lists what the plugin can do on your computer, and what each line means is explained right after these clicks. Select **Add**, at the top right.
5. Claude warns that the plugin runs code. Every plugin that does something on its own gets this warning. Select **Continue**.
6. The page now shows **Added**. There's nothing else to do there.

### 2. Send this sentence in a new chat

In the Claude app, select **Code**, open a new chat, paste this sentence, and send it. If Claude asks for a folder, any will do, such as Documents. The sentence, with your key in it, is in the email you get from us:

```
Turn on my General Lessons. My key is YOUR-KEY. If no note from General
Lessons comes with this message, it isn't in this chat yet: don't run
anything, just tell me to open Customize > Plugins in the Claude app, check
that General Lessons shows as added there, and send this sentence again in a
new Claude Code chat.
```

**Claude answers that General Lessons is working: that's when the install is done.** Did it say the plugin isn't in the chat? Open **Customize** and **Plugins** in the app once more, wait for the list to show up, and send the sentence in a new chat. Happened twice? [Write to us](https://plugin.generallessons.workers.dev/support), and a real person helps you.

**Using Claude Code in the terminal, in an editor or in the cloud?** In the terminal or a code editor: after step 1, quit Claude Code, open it again, and paste the sentence. In the cloud (claude.ai/code, or a Claude Projects chat): paste the sentence into a new chat there.

After that, the plugin works in every new Claude Code chat, with nothing to paste again: on any computer signed in to this account, in cloud sessions and in Claude Projects threads.

### What Claude's safety notices mean

Claude shows a few safety notices on the way. What each one means for this plugin:

- **Only add marketplaces you trust.** Anthropic reviews only the plugins in its own directory, and this one isn't there. Its code is public, so you (or Claude) can read all of it: [github.com/felipe23cechet-beep/general-lessons](https://github.com/felipe23cechet-beep/general-lessons).
- **Can run code without asking.** The plugin has hooks: small scripts that run by themselves at set moments of a chat, such as when it starts or when you send a message. That's how it restarts a long chat with a note, stops a commit that has a password in it, and turns your corrections into rules.
- **Runs these connectors on your computer or in the cloud: lessons.** That's the small program that comes with the plugin and runs alongside each chat. It's how Claude looks up a lesson: it sends the lessons server a short description of the situation, and the server checks that your subscription is active. Your code, files and chats aren't sent.
- **Can send data to other services.** Claude can't check what a plugin's scripts send, so it warns that they could send something. This one sends the short description from the item above and codes that identify your subscription, never your files or your chats. The full list is under [What leaves my computer?](#what-it-runs-sends-and-fetches)

In a cloud session, the environment has to allow `plugin.generallessons.workers.dev`; Claude asks you the first time it's missing. Without an active subscription, the plugin installs but stays off.

## FAQ

<details><summary><b>Do I need an API key or a new account?</b></summary>

No. An API key is a separate, pay-per-use way to access Claude, and you don't need one: the plugin runs on the paid Claude plan you already have.

</details>

<details><summary><b>Is there a free trial?</b></summary>

Yes: 7 days, no payment details. [Ask for it here](https://plugin.generallessons.workers.dev/trial) with your email, and the install steps land in your inbox. It's one per Claude account, and it needs Claude Code signed in with a Claude account (Pro, Max, Ultra, Team or Enterprise), not an API key. When it ends, the plugin switches itself off, and what you taught Claude stays with you. Subscribe and it keeps going, with nothing to reinstall.

</details>

<details><summary><b>Where in Claude Code does it work?</b></summary>

It runs in the Claude desktop app (the Code tab), where we test it every day, and in Claude Projects threads, in the cloud or on your computer. Cloud sessions on claude.ai/code that aren't part of a project haven't been tested yet, so no promises there.

</details>

<details><summary><b>Does it work in Claude Projects?</b></summary>

Yes, in the new Claude Projects, the ones with threads. Follow the steps in your purchase email once: a few clicks in the Claude app, and one sentence to send in a chat. From then on, the plugin comes with your Claude account: every Claude Projects thread, cloud sessions, and every computer signed in to it.

Each thread sticks to one task, and new work goes to a new thread. A thread that gets past 200k hands its task to a fresh one on its own, and the main chat gives you the link. Projects has no bar under the chat, so the chat's size and your plan's usage come in a small line at the end of each reply. Your own lessons live in the project's files, shared by every thread. In a cloud thread, learning from your chats happens when the thread is marked resolved (it does that itself when its task is done), or when you ask Claude to learn from it.

</details>

<details><summary><b>What leaves my computer?</b></summary>

When Claude looks up a lesson, it sends a short description of the situation (in its own words), your subscription key (it's in the sentence you send once, to install), a random machine ID (it says nothing about you or what's on your computer), and a scrambled code of your Claude account ID: it ties the subscription to one account, gives each account one free trial, and lets the plugin work in Claude Projects without storing your key. Your code, files and chats stay on your machine. The description is only used to find lessons and isn't stored. More in the [Privacy Policy](https://plugin.generallessons.workers.dev/privacy).

</details>

<details><summary><b>What happens if I cancel?</b></summary>

When your paid period ends, the plugin switches itself off: no more lesson lookups, no new corrections saved on their own, no savings features. What's already yours stays: the rules and corrections you taught Claude, your own lessons file and anything Claude wrote in your projects. Nothing of yours gets deleted.

</details>

<details><summary><b>Is this an Anthropic product?</b></summary>

No. It's an independent product for Claude Code, not affiliated with or endorsed by Anthropic.

</details>

More in the [full FAQ](https://plugin.generallessons.workers.dev/#faq).

## What it runs, sends and fetches

- **Hooks** (Node.js scripts in `scripts/` and `templates/hooks/`) run at the start of each chat, when you send a message, around tool calls and at the end of a reply. They work on files on your machine: your project's notes, your own lessons, the chat's log for its size.
- **The lessons server** (`plugin.generallessons.workers.dev`) gets: a short description of the situation, in Claude's words, when Claude looks up a lesson; your subscription key or a scrambled code (sha256) of your Claude account ID; a random machine ID. Your code, files and chats aren't sent. The description is used to find lessons and isn't stored.
- **Learning from your chats** is an option, off until you say yes. When on, the end of a chat is checked by Claude, on your plan, for what cost you the most, and that becomes a lesson of yours, saved on your machine.
- **The subscription check**: at the start of each chat, the plugin asks the server whether your subscription is active.

[Privacy Policy](https://plugin.generallessons.workers.dev/privacy) · [Terms](https://plugin.generallessons.workers.dev/terms) · [Refund Policy](https://plugin.generallessons.workers.dev/refund)

## Uninstall

Paste this into Claude Code (this doesn't cancel your subscription):

```text
Uninstall the lessons plugin and leave nothing of it behind, without asking
me first. Step 1: if /lessons:uninstall exists, run it and remove everything
it finds, the plugin included. If it does not exist, the plugin is already
gone: skip to step 2. Step 2, in both cases: search ~/.claude, every
CLAUDE.md, my settings (the global ones and those of each project) and your
memory for anything left from the plugin, and remove it. Then tell me what
you removed.
```

Then remove it in **Customize > Plugins** on claude.ai.

---

General Lessons is an independent product for Claude Code, not affiliated with or endorsed by Anthropic. The code here is shared so you can see what runs on your machine; using it needs an active subscription (see [LICENSE](LICENSE)).

<!-- Gerado por site/lib/readme.ts a partir dos textos do site. Não edite aqui: edite o site e rode o teste com ATUALIZAR_README=1. -->
