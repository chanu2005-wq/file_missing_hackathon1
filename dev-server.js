#!/usr/bin/env node
/**
 * Local verification server for the ASTRA-97 404 page.
 *
 * GitHub Pages (and most hosts) serve a specially named document with a real
 * HTTP 404 status for unknown routes. `python -m http.server` cannot do that,
 * so this tiny zero-dependency server reproduces the behaviour locally.
 *
 *   node dev-server.js            → http://127.0.0.1:8123
 *   node dev-server.js 4000       → http://127.0.0.1:4000
 *
 * Routes:
 *   /                     → 200, the page itself (local convenience)
 *   /404FileMissing.html  → 200, the page itself
 *   /404.html             → 200, the page itself
 *   /robots.txt           → 200
 *   anything else         → 404 with the ASTRA-97 document as the body
 */

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.argv[2] || 8123);
const HOST = "127.0.0.1";
const DOCUMENT = path.join(ROOT, "404FileMissing.html");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function send(res, status, body, type) {
  res.writeHead(status, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function serveDocument(res, status) {
  fs.readFile(DOCUMENT, (error, buffer) => {
    if (error) {
      send(res, 500, "404FileMissing.html could not be read.");
      return;
    }
    send(res, status, buffer, MIME[".html"]);
  });
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://" + HOST).pathname);
  } catch (error) {
    serveDocument(res, 400);
    return;
  }

  if (pathname === "/" || pathname === "/404FileMissing.html" || pathname === "/404.html") {
    serveDocument(res, 200);
    return;
  }

  const target = path.normalize(path.join(ROOT, pathname));
  if (!target.startsWith(ROOT)) {
    serveDocument(res, 403);
    return;
  }

  fs.stat(target, (error, stats) => {
    if (!error && stats.isFile()) {
      fs.readFile(target, (readError, buffer) => {
        if (readError) {
          serveDocument(res, 404);
          return;
        }
        send(res, 200, buffer, MIME[path.extname(target).toLowerCase()] || "application/octet-stream");
      });
      return;
    }
    serveDocument(res, 404);
  });
});

server.listen(PORT, HOST, () => {
  console.log("ASTRA-97 local server → http://" + HOST + ":" + PORT + "/");
  console.log("Unknown routes are answered with HTTP 404 and the recovery document.");
});
