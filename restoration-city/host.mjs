import { createServer } from "node:http";
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir, networkInterfaces } from "node:os";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { Match } from "./game/match.mjs";

const web = fileURLToPath(new URL("./web", import.meta.url));
const defaultSave = () => join(process.env.XDG_STATE_HOME || join(homedir(), ".local", "state"), "learnmon-city", "city.json");
const extensions = new Map(Object.entries({
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".wav": "audio/wav", ".ogg": "audio/ogg", ".mp3": "audio/mpeg",
}));

function diskStore(savePath) {
  const path = resolve(savePath);
  mkdirSync(dirname(path), { recursive: true });
  const pending = `${path}.${process.pid}.tmp`;
  return {
    saved: existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : undefined,
    persist(state) {
      const descriptor = openSync(pending, "w", 0o600);
      try {
        writeFileSync(descriptor, JSON.stringify(state));
        fsyncSync(descriptor);
      } finally {
        closeSync(descriptor);
      }
      renameSync(pending, path);
    },
  };
}

function reply(res, status, value) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(value));
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= 8192) chunks.push(chunk);
  }
  if (size > 8192) throw new Error("The request is too large.");
  const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("The request must be an object.");
  return body;
}

function serveStatic(req, res, pathname) {
  const relative = pathname === "/" ? "index.html" : pathname.substring(1);
  const path = resolve(web, relative);
  const type = extensions.get(extname(path));
  if (!path.startsWith(web + sep) || !type) {
    reply(res, 404, { ok: false, message: "Page not found." });
    return;
  }
  let body;
  try {
    body = readFileSync(path);
  } catch {
    reply(res, 404, { ok: false, message: "Page not found." });
    return;
  }
  res.writeHead(200, { "Content-Type": type, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache", "Content-Length": body.length });
  res.end(req.method === "HEAD" ? undefined : body);
}

export async function startHost({ host = "127.0.0.1", port = 27643, savePath = defaultSave(), content, now } = {}) {
  if (!content) {
    const [{ sites, topology }, { cases }] = await Promise.all([
      import("./game/map.mjs"), import("./game/content.mjs"),
    ]);
    content = { sites, topology, cases };
  }
  const store = diskStore(savePath);
  const match = new Match({ ...content, ...store, now });
  if (!store.saved) store.persist(match.state);

  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      const token = req.headers.authorization?.match(/^Bearer ([0-9a-f]{48})$/)?.[1];
      if (pathname === "/api/state" && req.method === "GET") {
        const state = match.view(token);
        reply(res, state ? 200 : 401, state ? { ok: true, state } : { ok: false, message: "Rejoin from the title screen." });
      } else if (pathname === "/api/status" && req.method === "GET") {
        reply(res, 200, { ok: true });
      } else if (req.method === "POST" && ["/api/join", "/api/action"].includes(pathname)) {
        let body;
        try {
          body = await readJson(req);
        } catch {
          reply(res, 400, { ok: false, message: "The city could not read that request." });
          return;
        }
        const result = pathname === "/api/join" ? match.join(body) : match.act(token, body);
        const unauthorized = pathname === "/api/action" && !result.state;
        reply(res, unauthorized ? 401 : 200, result);
      } else if (req.method === "GET" || req.method === "HEAD") {
        serveStatic(req, res, pathname);
      } else {
        reply(res, 405, { ok: false, message: "That request is unavailable." });
      }
    } catch (error) {
      console.error("Could not serve a city request:", error.message);
      reply(res, 500, { ok: false, message: "The host could not save this action. Try again." });
    }
  });

  await new Promise((ready, failed) => {
    server.once("error", failed);
    server.listen(port, host, ready);
  });
  return {
    server,
    address: server.address(),
    room: match.state.room,
    close: () => new Promise((ready, failed) => server.close(error => error ? failed(error) : ready())),
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      host: { type: "string", default: "127.0.0.1" },
      port: { type: "string", default: "27643" },
      save: { type: "string", default: defaultSave() },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log("Usage: node host.mjs [--host 127.0.0.1] [--port 27643] [--save FILE]");
    console.log("Set --host 0.0.0.0 to let other players join from your local network.");
    return;
  }
  const port = Number(values.port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("Port must be between 0 and 65535.");
  const running = await startHost({ host: values.host, port, savePath: values.save });
  const addresses = values.host === "0.0.0.0"
    ? ["127.0.0.1", ...Object.values(networkInterfaces()).flat().filter(iface => !iface.internal && iface.family === "IPv4").map(iface => iface.address)]
    : [values.host];
  console.log(`Room code ${running.room}`);
  for (const host of new Set(addresses)) {
    console.log(`Join at http://${host.includes(":") ? `[${host}]` : host}:${running.address.port}/?room=${running.room}`);
  }
  console.log(`Save file ${resolve(values.save)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
