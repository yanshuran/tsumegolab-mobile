import { spawn } from "node:child_process";
import { createServer } from "vite";
import { existsSync } from "node:fs";
if (!existsSync(".wrangler/state/v3/d1")) {
  console.error("Run npm run seed first.");
  process.exit(1);
}
const api = spawn(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "dev",
    "--local",
    "--port",
    "8787",
    "--ip",
    "127.0.0.1",
  ],
  { stdio: "inherit", windowsHide: true },
);
let server;
let closing = false;
async function shutdown(code) {
  if (closing) return;
  closing = true;
  await server?.close();
  api.kill();
  process.exitCode = code;
}
api.on("exit", (code) => shutdown(code ?? 1));
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
try {
  for (let i = 0; i < 100 && !closing; i++) {
    const r = await fetch("http://127.0.0.1:8787/api/play", {
      method: "POST",
    }).catch(() => null);
    if (r?.status === 401) break;
    if (i === 99) throw Error("Local worker did not start");
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  if (!closing) {
    server = await createServer();
    await server.listen();
    server.printUrls();
  }
} catch (err) {
  console.error(err);
  await shutdown(1);
}
