// Starts the built VS Code's own web server with a throwaway profile, opens it in headless
// Chrome, and uses the mouse in it. The workbench is the same code as in the desktop app.
//
//   node mouse-shortcuts.mjs stock     without mouse shortcuts every click does what it always did  (guard)
//   node mouse-shortcuts.mjs change    clicks and the wheel run the commands in keybindings.json     (proof)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { FILES, SETTINGS, run } from "./scenario.mjs";

const app = process.cwd();
const main = path.join(app, "out/server-main.js");
if (!fs.existsSync(main)) {
  console.error("no built VS Code in " + app + " (run the build first)");
  process.exit(2);
}
const browser = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((c) => c && fs.existsSync(c));
if (!browser) {
  console.error("no Chrome/Chromium found; set CHROME");
  process.exit(2);
}

// inside the app's own ignored build folder: a short path, which the server needs for its sockets
fs.mkdirSync(path.join(app, ".build"), { recursive: true });
const dir = fs.mkdtempSync(path.join(app, ".build", "msk-"));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "msk-chrome-"));
const settings = path.join(dir, "data/data/Machine/settings.json");
const work = path.join(dir, "work");
fs.mkdirSync(path.dirname(settings), { recursive: true });
fs.mkdirSync(work);
for (const [name, text] of Object.entries(FILES)) fs.writeFileSync(path.join(work, name), text);
fs.writeFileSync(settings, JSON.stringify(SETTINGS));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let log = "";
const start = (command, args, env = {}) => {
  const child = spawn(command, args, { cwd: app, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  return child;
};
const server = start(process.execPath, [main, "--host", "127.0.0.1", "--port", "0", "--without-connection-token", "--accept-server-license-terms",
  "--server-data-dir", path.join(dir, "data"), "--telemetry-level", "off"], { NODE_ENV: "development", VSCODE_DEV: "1" });
// --no-sandbox: a browser cannot start its own sandbox inside the operating-system sandbox this check runs in
const chrome = start(browser, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-sync",
  "--window-size=1280,800", "--user-data-dir=" + profile, "--remote-debugging-port=0", "about:blank"]);
const end = async (code) => {
  for (const child of [chrome, server]) { try { child.kill("SIGKILL"); } catch {} }
  await sleep(1500);
  for (const d of [dir, profile]) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 }); } catch {} }
  process.exit(code);
};
const fail = (message) => { console.error("FAIL: " + message); return end(1); };
const until = async (what, seconds, f) => {
  for (let i = 0; i < seconds * 4; i++) { const v = await f().catch(() => null); if (v) return v; await sleep(250); }
  console.error(log.slice(-1500));
  await fail(what);
};

const web = await until("the VS Code server did not start", 60, async () => /Extension host agent listening on (\d+)/.exec(log)?.[1]);
const port = await until("the browser did not start", 60, async () => /DevTools listening on ws:\/\/[^:]+:(\d+)/.exec(log)?.[1]);
const page = await until("no browser page", 30, async () => (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"));
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d.result ?? {}); waiting.delete(d.id); };
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;
const file = "vscode-remote://127.0.0.1:" + web + path.join(work, "orders.ts");
await send("Page.enable");
await send("Page.navigate", { url: `http://127.0.0.1:${web}/?folder=${encodeURIComponent(work)}&payload=${encodeURIComponent(JSON.stringify([["openFile", file]]))}` });


// In a browser, keybindings.json is kept by the browser: write it the way a person does.
const setKeybindings = async (ui, rules) => {
  await ui.command("Preferences: Open Keyboard Shortcuts (JSON)");
  await ui.until("keybindings.json did not open", 20, async () => (await ui.activeTab()) === "keybindings.json");
  await ui.key("a", ui.MOD);
  await send("Input.insertText", { text: JSON.stringify(rules) });
  for (let i = 0; i < 6; i++) await ui.key("Delete"); // the brackets and quotes the editor closed by itself
  await ui.key("s", ui.MOD);
  await ui.until("keybindings.json was not saved", 10, async () => !(await js(`!!document.querySelector(".tab.active.dirty")`)));
  await ui.command("View: Close Editor");
};
try { await run({ mode: process.argv[2], send, js, sleep, setKeybindings }); } catch (e) { console.error(log.slice(-800)); await fail(e.message); }
await end(0);
