<!-- modjolt:generated start -->

# microsoft/vscode: I want to choose what each mouse click does in VS Code: name mouse buttons…

**Amit Spitzer**

A community mod. Not reviewed by ModJolt. Not endorsed by vscode.

I want to choose what each mouse click does in VS Code: name mouse buttons and the wheel in keybindings.json, such as ctrl+click, middleclick and shift+wheelup, run any command with them, and turn off the built-in ones (microsoft/vscode#3130)

![VS Code with keybindings.json below the code: a middle click goes to the definition, mouse button 4 goes back, command click selects the word and shift middle click adds a cursor](evidence/mouse-shortcuts.gif)

_VS Code with keybindings.json below the code: a middle click goes to the definition, mouse button 4 goes back, command click selects the word and shift middle click adds a cursor (mod content `b2cadd4196fc`, 2026-12-17)._

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `b0a88f1ae0e7` (from tag `1.151.0`), mod content `b2cadd4196fc`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: clicks-run-commands passed, stock-unchanged passed. Date: 2026-12-17. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 24.22.3.

## What it does and does not do

It changes these files of microsoft/vscode at commit `b0a88f1ae0e7` (from tag `1.151.0`):

- `src/vs/base/browser/mouseKeybinding.ts`
- `src/vs/base/common/keyCodes.ts`
- `src/vs/editor/common/standalone/standaloneEnums.ts`
- `src/vs/monaco.d.ts`
- `src/vs/workbench/contrib/keybindings/browser/keybindings.contribution.ts`
- `src/vs/workbench/contrib/keybindings/browser/mouseKeybindings.ts`
- `src/vs/workbench/contrib/preferences/browser/keybindingWidgets.ts`
- `src/vs/workbench/services/keybinding/browser/keybindingService.ts`

| Check | What it shows | Command |
|---|---|---|
| `clicks-run-commands` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/mouse-shortcuts.mjs" change` |
| `stock-unchanged` | guard: passed with and without the mod | `node "$MODJOLT_CHECKS/mouse-shortcuts.mjs" stock` |

It does not touch your existing copies of vscode or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [microsoft/vscode](https://github.com/microsoft/vscode), MIT; its licence file: [UPSTREAM-LICENSE.txt](UPSTREAM-LICENSE.txt) (`LICENSE.txt`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- This mod: Amit Spitzer
- Independent of the microsoft/vscode project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
