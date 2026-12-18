# VS Code, with mouse shortcuts

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by Microsoft or the VS Code project.

![VS Code with keybindings.json below the code: a middle click goes to the definition, mouse button 4 goes back, command click selects the word and shift middle click adds a cursor](images/mouse-shortcuts.gif)

Choose what every mouse button does in [VS Code](https://github.com/microsoft/vscode) **1.151.0**. Middle click to go to the definition, side button to go back, ctrl+click to select a word, the wheel to zoom: name the click in `keybindings.json` and give it any command.

[1,941 people asked for this](https://github.com/microsoft/vscode/issues/3130), and the request has been open since February 2016 (counted on 2026-12-17).

**Asked for in** [vscode #3130](https://github.com/microsoft/vscode/issues/3130) ([our answer](https://github.com/microsoft/vscode/issues/3130#issuecomment-7813298099)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me microsoft/vscode with this exact mod: https://github.com/modjolt/vscode-mouse-shortcuts/tree/ddf7e465faae0f5fdb470a5f8b8a81e3a55f47ce/mouse-shortcuts and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the VS Code version the mod names. VS Code needs Node.js 24.22.3 and pnpm (corepack enable) on PATH before the install. After the install and before the import, run pnpm run build-fast once in that copy: it builds plain VS Code with VS Code's own command, outside ModJolt's isolation, and without it the import fails, because a first build writes files the isolation refuses. Then set the build command with modjolt config build 'mkdir -p .build/bin && corepack enable --install-directory .build/bin pnpm && PATH="$PWD/.build/bin:$PATH" node build/next/build-fast.ts'. Ask me to approve in a terminal where node -v prints v24.22.3. If the approval says the build folder could not be brought up to date, run pnpm run build-fast once more, with that Node.js, before the import. VS Code needs Node.js 24.22.3 and pnpm (corepack enable) on PATH before the install. After the install and before the import, run pnpm run build-fast once in that copy: it builds plain VS Code with VS Code's own command, outside ModJolt's isolation, and without it the import fails, because a first build writes files the isolation refuses. Then set the build command with modjolt config build 'mkdir -p .build/bin && corepack enable --install-directory .build/bin pnpm && PATH="$PWD/.build/bin:$PATH" node build/next/build-fast.ts'. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `ddf7e465faae0f5fdb470a5f8b8a81e3a55f47ce`.

## What it does and does not do

Put mouse buttons in `keybindings.json`, the same way as keys:

```json
[
  { "key": "middleclick", "command": "editor.action.revealDefinition" },
  { "key": "mouseback", "command": "workbench.action.navigateBack" },
  { "key": "ctrl+click", "command": "editor.action.selectWordAtClick" },
  { "key": "shift+middleclick", "command": "editor.action.addCursorAtClick" },
  { "key": "alt+wheelup", "command": "editor.action.fontZoomIn" },
  { "key": "alt+click", "command": "" }
]
```

| Name | What it is |
|---|---|
| `click`, `doubleclick` | left button |
| `middleclick`, `rightclick` | middle and right button |
| `mouseback`, `mouseforward` | side buttons 4 and 5 |
| `wheelup`, `wheeldown` | the wheel, one command for each notch |

Add `ctrl`, `shift`, `alt` and `cmd` as you like. `when` and `args` work, and so do sequences such as `ctrl+k middleclick`. Any command can be used, also from extensions.

**Or record it.** In the Keyboard Shortcuts screen, double-click a command and click in the box with the combination you want.

**The command runs where you clicked.** The cursor goes to the click first, so Go to Definition opens the word under the pointer. A click inside a selection keeps the selection. Commands of the window, such as Go Back, leave the cursor alone.

**Turn off a built-in click.** An empty command takes away what VS Code does: with `"alt+click"` and `""`, alt+click is an ordinary click. The same works for `ctrl+click` (`cmd+click` on a Mac), which then no longer opens the definition.

**Two new commands.** Select Word at Click and Add Cursor at Click, for people who come from Visual Studio or Sublime Text.

**Clicks you did not name do what they always did.** In an editor, a mouse shortcut works on the code, not on line numbers, scrollbars or the find box. In the rest of the window it needs a `when`, so a middle click still closes a tab. The side buttons work everywhere.

**What VS Code has already.** Since September 2025 the setting `editor.mouseMiddleClickAction` can make the middle button open links and definitions. If that is all you need, use it; no patch required.

**Limits.** No shortcuts for dragging. Clicks inside extension pages, such as the Markdown preview, are not seen. In a list such as the Explorer, the command works on the selected item, not on the one under the pointer. With an empty command for `ctrl+click`, links are still underlined when you hold the key. It is a change to the source, so it works in a VS Code you build yourself (Code - OSS), not in the one downloaded from Microsoft. Code - OSS does not come set up for Microsoft's extension marketplace.

**Without ModJolt.** It is an ordinary patch. With Node.js 24.22.3 and pnpm:

```bash
git clone --depth 1 -b 1.151.0 https://github.com/microsoft/vscode.git vscode-mouse-app
cd vscode-mouse-app
curl -fsSL https://raw.githubusercontent.com/modjolt/vscode-mouse-shortcuts/main/mouse-shortcuts/patch.diff | git apply
pnpm install --frozen-lockfile
pnpm run build-fast
./scripts/code.sh
```

It goes together with [vscode-ui-font](https://github.com/modjolt/vscode-ui-font): the two patches apply on top of each other.

**Tests.** The checks click and scroll in the built workbench, in Chrome. The same steps passed in the desktop app on a Mac. VS Code's own unit tests: 85,056 passed and 2 failed; the same 2 fail without the patch.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-17. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-17. Code: VS Code 1.151.0, mod tree `ddf7e465faae0f5fdb470a5f8b8a81e3a55f47ce`. Evidence: `mouse-shortcuts/images/mouse-shortcuts.gif` in that tree. Checks: `clicks-run-commands` and `stock-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 24. Node.js 24.22.3 and pnpm. VS Code is large: about 5 GB on disk, and about 5 minutes to install and build on the Mac it was tested on.

## Licence

Independent mod, not endorsed by Microsoft or the VS Code project; the code change follows VS Code's MIT licence ([UPSTREAM-LICENSE](mouse-shortcuts/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
