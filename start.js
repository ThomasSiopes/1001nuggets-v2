// Production entry point (`npm start`, which Heroku runs).
//
// Runs the whole site in one dyno, as two processes:
//   - this process: the Express + Apollo API (backend/server.js) on an
//     internal port, API_PORT (3001);
//   - a child process: the Next.js site (frontend-next) on $PORT, the port the
//     public reaches. It fetches data from the API over 127.0.0.1 and forwards
//     /graphql and the sitemap URLs to it.
//
// If either part stops, the whole dyno stops, so Heroku restarts it instead of
// leaving half a site running.
//
// Memory: Node sizes its heap as if it had the dyno to itself, so each process
// gets a limit. With these defaults the pair stays within a 512 MB dyno.
//   API_HEAP_MB (default 160): set in package.json's start script.
//   WEB_HEAP_MB (default 256): for the Next.js process, set below.
// Raise both (Heroku config vars) on a bigger dyno.
const { spawn } = require("node:child_process");
const net = require("node:net");
const path = require("node:path");

const PUBLIC_PORT = process.env.PORT || "3000";
const API_PORT = (process.env.API_PORT ||= "3001");
const WEB_HEAP_MB = process.env.WEB_HEAP_MB || "256";
const API_WAIT_MS = 30_000; // Heroku allows 60s to boot

let web = null;
let stopping = false;

// Resolves once something is listening on the port (Express only listens
// after MongoDB has connected), or after `timeout` ms.
function waitForPort(port, timeout) {
  const deadline = Date.now() + timeout;
  return new Promise((resolve) => {
    const attempt = () => {
      const socket = net.connect(Number(port), "127.0.0.1");
      socket.once("connect", () => { socket.destroy(); resolve(true); });
      socket.once("error", () => {
        socket.destroy();
        if (Date.now() > deadline) resolve(false);
        else setTimeout(attempt, 250);
      });
    };
    attempt();
  });
}

function stop(signal, exitCode) {
  if (stopping) return;
  stopping = true;
  if (web && web.exitCode === null && web.signalCode === null) {
    web.once("exit", () => process.exit(exitCode));
    web.kill(signal);
    setTimeout(() => process.exit(exitCode), 8_000).unref(); // don't wait forever
  } else {
    process.exit(exitCode);
  }
}

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => { console.log(`[start] ${signal} received; stopping.`); stop(signal, 0); });
}
// If this process dies (e.g. the API crashes), take the site down with it.
process.on("exit", () => { if (web && web.exitCode === null) web.kill("SIGTERM"); });

// The API runs in this process.
require("./backend/server.js");

(async () => {
  const ready = await waitForPort(API_PORT, API_WAIT_MS);
  if (stopping) return;
  if (!ready) console.warn(`[start] API not listening after ${API_WAIT_MS / 1000}s (is MongoDB reachable?); starting the site anyway.`);

  const nextDir = path.join(__dirname, "frontend-next");
  const nextBin = require.resolve("next/dist/bin/next", { paths: [nextDir] });
  web = spawn(process.execPath, [`--max-old-space-size=${WEB_HEAP_MB}`, nextBin, "start", "-p", PUBLIC_PORT], {
    cwd: nextDir,
    env: { ...process.env, PORT: PUBLIC_PORT, API_ORIGIN: process.env.API_ORIGIN || `http://127.0.0.1:${API_PORT}` },
    stdio: "inherit",
  });
  web.on("exit", (code, signal) => {
    if (stopping) return;
    console.error(`[start] Next.js stopped (${signal || `exit code ${code}`}); shutting down.`);
    stop("SIGTERM", 1);
  });
})();
