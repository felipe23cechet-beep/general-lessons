# 12 mistakes from real Claude Code projects, and the line that stops each one

Each of these happened, or came one step from happening, while building real projects with Claude Code. For each one there's what went wrong and one line you can paste into your `CLAUDE.md` so it doesn't happen to you.

Want all 12 lines at once? [Copy the block at the end](#all-12-lines).

**In your terminal and in git**

1. [The next commit would have published every key](#1-the-next-commit-would-have-published-every-key)
2. [The command froze, waiting for someone to type](#2-the-command-froze-waiting-for-someone-to-type)
3. [It timed out, but the server had already saved it](#3-it-timed-out-but-the-server-had-already-saved-it)
4. [`npx prettier` rewrote a project that doesn't use Prettier](#4-npx-prettier-rewrote-a-project-that-doesnt-use-prettier)
5. [Part of the commit message ran as a command](#5-part-of-the-commit-message-ran-as-a-command)
6. [Checking one setting put an API key in the chat](#6-checking-one-setting-put-an-api-key-in-the-chat)

**In your code and your data**

7. [The view that got around row level security](#7-the-view-that-got-around-row-level-security)
8. [The error nobody read looked like "no records"](#8-the-error-nobody-read-looked-like-no-records)
9. [Page 2 repeated a row and skipped another](#9-page-2-repeated-a-row-and-skipped-another)
10. ["Everyone except" let the new type in](#10-everyone-except-let-the-new-type-in)
11. [The test for the bug passed with the bug still there](#11-the-test-for-the-bug-passed-with-the-bug-still-there)
12. [Every test passed and CI still failed](#12-every-test-passed-and-ci-still-failed)

## In your terminal and in git

### 1. The next commit would have published every key

Claude was blocked from *reading* the file with the keys, so it looked safe. But the project had no `.gitignore`, and the workflow ran `git add -A` on its own. Reading and committing are two separate problems, and the second one is worse.

> Before the first `git add` in a project, run `git check-ignore -v` on every file that holds keys (`.env`, `.env.local`). If it prints nothing, stop and fix `.gitignore` first. If a key ever reaches a commit that was pushed, replace the key: deleting it from the history isn't enough.

There's a second file to check. When you pick "Yes, and don't ask again", Claude Code saves the approved command in `.claude/settings.local.json`, including any password typed in it. Claude Code keeps that file out of git on your own machine, but that doesn't help if it was committed before, and the protection doesn't travel with the project. In November 2026, [researchers at Apiiro found 1,122 public copies of that file with at least one secret inside](https://thehackernews.com/2026/11/claude-codes-dont-ask-again-file.html). To see if yours is in git, run this in the project's folder:

```bash
git ls-files .env .env.local .claude/settings.local.json
```

If it prints a file name, git is tracking that file. Run `git rm --cached <file>`, add the file to `.gitignore`, and replace any key that was in it.

### 2. The command froze, waiting for someone to type

`npx supabase migration new <name>` sat there until the time limit. That tool reads from standard input (stdin) when it isn't in a real terminal, and in Claude's shell stdin stays open and empty. So the tool waited for typing that was never going to come.

> Run any command-line tool that might read input with `< /dev/null`, so it goes ahead or fails right away. If it asks for a confirmation, use its own flag (such as `--yes`).

### 3. It timed out, but the server had already saved it

A script was making eight changes to a remote service. One came back `Request timed out`. The server had received it and saved it; only the reply got lost. Running the script again could have meant a second charge, a second record or a second email.

> After a network error on a command that writes something, never just run it again. First read what's there, then apply only what's missing.

### 4. `npx prettier` rewrote a project that doesn't use Prettier

To tidy up a few new files, Claude ran `npx prettier --write` on some folders. The project didn't have Prettier, so `npx` downloaded it and reformatted everything it was pointed at, including a file that had nothing to do with the task. Undoing it took a stash and redoing the work by hand.

> Run the project's own tools with `npx --no <tool>`: if the project doesn't have the tool, it fails instead of downloading it. Then ask before installing. Never format a file the task didn't touch.

### 5. Part of the commit message ran as a command

The message had a column name between backticks, the way you'd write it in Markdown. Inside double quotes, the shell runs whatever is between backticks. The commit went out with a hole where the name should have been.

> Write commit messages in single quotes or in a heredoc with a quoted delimiter (`<<'EOF'`). In double quotes, backticks run as commands and `$` gets expanded.

### 6. Checking one setting put an API key in the chat

Claude printed the `env` block of a settings file to see if a proxy was set. The same block had an API key for another service, in plain text, and it ended up in the chat's transcript. The file was fine. The command was the mistake.

> To check environment variables or a settings file, print only the names and whether each one is set. Never print the values.

## In your code and your data

### 7. The view that got around row level security

The table had row level security on, with careful policies. Then came a view on top of it, just to join two names. In Postgres, a view runs by default with the permissions of its *owner*, not of whoever queries it. On that Supabase project, it would have handed the whole table to anyone with the public key, with no error anywhere. (Newer Supabase projects need an explicit grant first, but any role you grant the view to still sees every row.)

> Create Postgres views with `with (security_invoker = on)` (Postgres 15 or newer). After turning on any access rule, query as the least privileged role and confirm that it only gets what it should see.

### 8. The error nobody read looked like "no records"

A function saved an audit entry with a column that didn't exist in the database. The code expected trouble: it dropped the field and tried again, with an empty `catch` at the end. Every entry was saved without its author, which was the only reason the feature existed. Nobody saw an error.

> Never write `const { data } = await query()` and drop the `error`: a failed query looks just like an empty table. If a fallback saves less than the main path, say so in the response, not only in the console.

### 9. Page 2 repeated a row and skipped another

The query was split into pages, but nothing said in what order. Without an `ORDER BY` on something unique, the database doesn't promise the same order twice. You get totals that look right and aren't. Sorting by date doesn't fix it either, because two rows can share a date.

> Every paginated query ends its `ORDER BY` with a unique column, such as the primary key (`ORDER BY date, id`).

### 10. "Everyone except" let the new type in

A query picked who would get an action that can't be undone. It could be written as "type A or B" or as "anything but C". Two days later, a new type was added. With "anything but C", it would have been included on its own, without anyone deciding it.

> When a query picks rows for something that can't be undone, list what goes in (`type IN (...)`), never what stays out (`type != ...`).

### 11. The test for the bug passed with the bug still there

The bug was a double click that ran the action twice. The new test passed, and it also passed on the old code: the testing tools wait between one click and the next, so the problem never had a chance to happen.

> After fixing a bug, take the fix out, run the new test and confirm that it fails. Then put the fix back.

### 12. Every test passed and CI still failed

A test started two promises and waited for them one at a time. When the second one failed while the first was still running, nobody was listening. Vitest said "45 passed" and exited with an error. It depended on which answer came first, so it passed on `main` and failed in a pull request that only changed docs.

> Handle a promise that can fail the moment you create it (`await f().catch((e) => e)` and then check the error, or `Promise.allSettled`). If CI fails with every test green, search the log for `Unhandled`.

## All 12 lines

Paste this into your `CLAUDE.md` and delete the ones that don't fit your project. Every line there is read in every chat, so keep only what you need.

```markdown
## Rules from mistakes in other projects

- Before the first `git add` in a project, run `git check-ignore -v` on every file that holds keys (`.env`, `.env.local`). If it prints nothing, stop and fix `.gitignore` first. If a key ever reaches a commit that was pushed, replace the key.
- Run any command-line tool that might read input with `< /dev/null`. If it asks for a confirmation, use its own flag.
- After a network error on a command that writes something, never just run it again. First read what's there, then apply only what's missing.
- Run the project's own tools with `npx --no <tool>`, so it fails instead of downloading a tool the project doesn't have. Then ask before installing. Never format a file the task didn't touch.
- Write commit messages in single quotes or in a heredoc with a quoted delimiter. In double quotes, backticks run as commands and `$` gets expanded.
- To check environment variables or a settings file, print only the names and whether each one is set. Never print the values.
- Create Postgres views with `with (security_invoker = on)`. After turning on any access rule, query as the least privileged role and confirm that it only gets what it should see.
- Never drop the `error` a query returns. If a fallback saves less than the main path, say so in the response, not only in the console.
- Every paginated query ends its `ORDER BY` with a unique column, such as the primary key.
- When a query picks rows for something that can't be undone, list what goes in (`type IN (...)`), never what stays out.
- After fixing a bug, take the fix out, run the new test and confirm that it fails. Then put the fix back.
- Handle a promise that can fail the moment you create it. If CI fails with every test green, search the log for `Unhandled`.
```

## Where these come from

I'm Felipe, and I make [General Lessons](https://plugin.generallessons.workers.dev/?ref=mistakes), a paid Claude Code plugin ($9/month, with a 7-day free trial and no payment details). It has 450+ lessons like these. Instead of keeping them all in your `CLAUDE.md`, Claude looks up the one that fits when it's about to decide something, and it saves your own corrections as rules too.

You don't need it to use this page. The page lives in the plugin's repository, but the plugin's license doesn't cover it: copy, change and share the 12 lines as you like.

Got a mistake that cost you an afternoon? [Open an issue](https://github.com/felipe23cechet-beep/general-lessons/issues) with what happened and what fixed it.

General Lessons is an independent product, not affiliated with or endorsed by Anthropic.
