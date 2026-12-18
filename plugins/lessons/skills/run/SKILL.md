---
name: run
description: Runs a /lessons: command that came in as text. In a Claude Projects thread or a scheduled task, a command the person typed reaches you inside the message, and most /lessons: commands can't be started from the Skill tool. Invoke it whenever a message from the person has a /lessons: command in it (such as /lessons:status), with that command's name and what follows it.
argument-hint: "<command name> [what the person typed after it]"
---

The command, and what came after it: $ARGUMENTS

1. The first word is the command's name (drop a leading `/lessons:` or `lessons:`). Read `${CLAUDE_PLUGIN_ROOT}/skills/<name>/SKILL.md`. No such folder? List the folder names in `${CLAUDE_PLUGIN_ROOT}/skills/` to the person in one line, as `/lessons:<name>`, and stop.
2. Follow that file's text below its `---` header as if the person had run the command. It names some values by placeholder, a `$` with a name after it (some inside braces); use these in their place:
   - CLAUDE_PLUGIN_ROOT: ${CLAUDE_PLUGIN_ROOT}
   - CLAUDE_PLUGIN_DATA: ${CLAUDE_PLUGIN_DATA}
   - user_config.my_lessons_folder: ${user_config.my_lessons_folder} (empty = ~/.claude/lessons/mine)
   - ARGUMENTS: the text after the command's name (empty if none)
3. Don't call the Skill tool for that command: that's what failed.
