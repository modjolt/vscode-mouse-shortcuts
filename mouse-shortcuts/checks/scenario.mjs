// What a person does with the mouse, and what must happen. The caller starts VS Code.
export const FILES = {
  "orders.ts": `import { total } from "./prices";

const first = total(20, 3);
const second = total(5, 8);

console.log(first);
console.log(second);
`,
  "prices.ts": `export function total(price: number, count: number) {
	return price * count;
}
`,
};
export const SETTINGS = {
  "workbench.startupEditor": "none", "telemetry.telemetryLevel": "off", "extensions.autoCheckUpdates": false, "chat.disableAIFeatures": true,
  "workbench.secondarySideBar.defaultVisibility": "hidden", "workbench.editor.enablePreview": false, "editor.minimap.enabled": false, "window.dialogStyle": "custom",
};
const ALT = 1, CTRL = 2, META = 4, SHIFT = 8;
const mac = process.platform === "darwin";
const MOD = mac ? META : CTRL, mod = mac ? "cmd" : "ctrl";
const MENU = `[...document.querySelectorAll(".shadow-root-host")].some(h => h.shadowRoot?.querySelector(".monaco-menu"))`;
const BUTTONS = { left: 1, right: 2, middle: 4, back: 8, forward: 16 };

export async function run({ mode, send, js, sleep, setKeybindings, desktop, settings }) {
  const until = async (what, seconds, f) => {
    let seen;
    for (let i = 0; i < seconds * 5; i++) { seen = await f(); if (seen) return seen; await sleep(200); }
    throw new Error(what);
  };
  const same = async (what, expected, f) => {
    let seen;
    for (let i = 0; i < 25; i++) { seen = await f(); if (JSON.stringify(seen) === JSON.stringify(expected)) return console.log("ok: " + what); await sleep(200); }
    throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(seen)}`);
  };
  const key = async (k, modifiers = 0) => {
    const code = /^[a-z]$/.test(k) ? "Key" + k.toUpperCase() : k;
    const vk = /^[a-z]$/.test(k) ? k.toUpperCase().charCodeAt(0) : { F1: 112, Delete: 46, Enter: 13, Escape: 27 }[k];
    const commands = mac && k === "a" && modifiers === META ? ["selectAll"] : undefined;
    for (const type of ["rawKeyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: vk, modifiers, ...(type === "rawKeyDown" && commands && { commands }) });
    await sleep(120);
  };
  const command = async (title) => {
    await key("F1");
    await until("no command palette", 10, () => js(`!!document.querySelector(".quick-input-widget:not([style*='display: none']) input")`));
    await send("Input.insertText", { text: title });
    const row = JSON.parse(await until("no command " + title, 10, () => js(`(() => { const b = [...document.querySelectorAll(".quick-input-list .monaco-list-row")].find(r => r.querySelector(".label-name")?.textContent === ${JSON.stringify(title)})?.getBoundingClientRect(); return b ? JSON.stringify([b.x + 60, b.y + b.height / 2]) : null; })()`)));
    await click(row);
    await sleep(300);
  };
  const activeTab = () => js(`document.querySelector(".tab.active")?.dataset.resourceName`);
  /** the middle of the letter at \`offset\` in the line that contains \`text\` */
  const at = async (text, word = text) => JSON.parse(await until(`"${text}" is not on screen`, 15, () => js(`(() => {
    const line = [...document.querySelectorAll(".editor-instance .view-line")].find(l => l.textContent.replace(/\\u00a0/g, " ").includes(${JSON.stringify(text)}));
    if (!line) return null;
    const t = line.textContent.replace(/\\u00a0/g, " "); let i = t.indexOf(${JSON.stringify(word)}, t.indexOf(${JSON.stringify(text)})) + 1;
    const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT); let n;
    while ((n = walk.nextNode())) { if (i < n.length) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); return JSON.stringify([b.x + 1, b.y + b.height / 2]); } i -= n.length; }
    return null; })()`)));
  const of = async (selector) => JSON.parse(await until(selector + " is not on screen", 15, () => js(`(() => { const b = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return b ? JSON.stringify([b.x + b.width / 2, b.y + b.height / 2]) : null; })()`)));
  const click = async ([x, y], { button = "left", modifiers = 0, count = 1 } = {}) => {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, modifiers });
    for (let c = 1; c <= count; c++) {
      await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button, buttons: BUTTONS[button], modifiers, clickCount: c });
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button, buttons: 0, modifiers, clickCount: c });
    }
    await sleep(250);
  };
  const wheel = ([x, y], deltaY, modifiers = 0) => send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY, modifiers });
  /** "Ln 3, Col 8 (5 selected)" from the status bar */
  const cursor = () => js(`document.querySelector('[id="status.editor.selection"]')?.textContent.trim()`);
  const line = (n) => js(`[...document.querySelectorAll(".editor-instance .view-line")].sort((a, b) => parseInt(a.style.top) - parseInt(b.style.top))[${n - 1}]?.textContent.replace(/\\u00a0/g, " ")`);
  const tabs = () => js(`[...document.querySelectorAll(".tab")].map(t => t.dataset.resourceName)`);
  const ui = { until, key, command, activeTab, MOD };
  const bind = async (...rules) => { await setKeybindings(ui, rules); };
  const reset = async () => { await click(await at("import")); await key("Escape"); };

  await until("the workbench did not finish loading", 90, () => js(`!!document.querySelector(".editor-instance .view-line span") && !!document.querySelector('[id="status.editor.selection"]') && !!document.querySelector(".explorer-folders-view .label-name")`));
  await sleep(2500);

  if (typeof mode === "function") return mode({ ...ui, settings, bind, reset, click, at, of, wheel, cursor, line, tabs, same, send, js, sleep, MOD, mod, SHIFT, ALT, CTRL });
  if (mode === "stock") {
    await click(await at("console.log(first)", "first"));
    await same("a click puts the cursor there", "Ln 6, Col 14", cursor);
    await click(await at("console.log(second)", "second"), { modifiers: ALT });
    await same("alt+click adds a cursor", "2 selections", cursor);
    await reset();
    await click(await at("const second", "second"), { count: 2 });
    await same("a double click selects the word", "Ln 4, Col 13 (6 selected)", cursor);
    await reset();
    await click(await at("const second", "second"), { button: "right" });
    await same("a right click opens the menu", true, () => js(`${MENU} || ${!!desktop}`));
    await key("Escape");
    await click(await of('.tab[data-resource-name="orders.ts"]'), { button: "middle" });
    await same("a middle click closes a tab", [], tabs);
    console.log("OK: without mouse shortcuts nothing changes");
    return;
  }

  await bind(
    { key: `${mod}+click`, command: "editor.action.selectWordAtClick" },
    { key: "middleclick", command: "editor.action.commentLine" },
    { key: "shift+middleclick", command: "editor.action.addCursorAtClick" },
    { key: `${mod}+doubleclick`, command: "editor.action.copyLinesDownAction" },
    { key: "shift+alt+rightclick", command: "editor.action.deleteLines" },
    { key: "alt+click", command: "" },
    { key: "mouseback", command: "editor.action.insertLineAfter", when: "editorTextFocus" },
    { key: "alt+wheelup", command: "editor.action.fontZoomIn" },
    { key: `${mod}+k middleclick`, command: "editor.action.transformToUppercase" },
    { key: "shift+click", command: "workbench.action.toggleSidebarVisibility", when: "!editorTextFocus" },
  );
  await reset();

  await click(await at("const second", "second"), { modifiers: MOD });
  await same(`${mod}+click selects the word, instead of going to the definition`, "Ln 4, Col 13 (6 selected)", cursor);
  await click(await at("console.log(first)"), { button: "middle" });
  await same("middleclick comments out the line that was clicked, not the line with the cursor", ["// console.log(first);", "const second = total(5, 8);"], async () => [await line(6), await line(4)]);
  await click(await at("// console.log(first)"), { button: "middle" });
  await same("and back", "console.log(first);", () => line(6));
  await reset();
  await click(await at("console.log(first)", "first"));
  await click(await at("console.log(second)", "second"), { button: "middle", modifiers: SHIFT });
  await same("shift+middleclick adds a cursor", "2 selections", cursor);
  await reset();
  await click(await at("console.log(first)", "first"));
  await click(await at("console.log(second)", "second"), { modifiers: ALT });
  await same('alt+click with the command "" is an ordinary click', "Ln 7, Col 14", cursor);
  await reset();
  await click(await at("console.log(second)"), { button: "right", modifiers: SHIFT | ALT });
  await same("shift+alt+rightclick deletes the line", "", () => line(7));
  await same("and opens no menu", false, () => js(MENU));
  await click(await at("const first"));
  await click(await at("const first"), { button: "back" });
  await same("mouseback runs its command", ["const first = total(20, 3);", "", "const second = total(5, 8);"], async () => [await line(3), await line(4), await line(5)]);
  await click(await at("const second", "second"), { modifiers: MOD });
  await key("k", MOD);
  await click(await at("const second", "second"), { button: "middle" });
  await same(`${mod}+k middleclick is a sequence, and a click in the selection keeps it`, "const SECOND = total(5, 8);", () => line(5));
  const size = () => js(`parseFloat(getComputedStyle(document.querySelector(".editor-instance .view-line")).fontSize)`);
  const was = await size();
  await wheel(await at("const first"), -120, ALT);
  await same("alt+wheelup runs its command", true, async () => (await size()) > was);

  await js(`document.querySelector(".explorer-folders-view .monaco-list").focus()`);
  await click(await of(".explorer-folders-view .label-name"), { modifiers: SHIFT });
  await same('outside the code a shortcut with a "when" works', true, () => js(`document.querySelector(".part.sidebar")?.offsetWidth === 0 || !document.querySelector(".part.sidebar")?.checkVisibility()`));
  const before = await tabs();
  await click(await of(".tab.active"), { button: "middle" });
  await until("no question about saving", 10, async () => (await js(`!!document.querySelector(".monaco-dialog-box")`)) || (await tabs()).length < before.length);
  console.log("ok: a middle click on a tab still closes it");
  console.log("OK: the mouse follows keybindings.json");
}
