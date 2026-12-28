/**
 * DirectAdmin / Phusion Passenger & Node.js Production Entry Point
 * Usage: NODE_ENV=production node server.js
 */
const http = require("http");
const { parse } = require("url");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOST || "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const server = http.createServer((req, res) => {
      const parsedUrl = parse(req.url || "/", true);
      handle(req, res, parsedUrl);
    });

    server.listen(port, hostname, () => {
      console.log(
        JSON.stringify({
          level: "info",
          event: "server_started",
          env: process.env.NODE_ENV || "development",
          url: `http://${hostname}:${port}`,
          timestamp: new Date().toISOString(),
        })
      );
    });
  })
  .catch((err) => {
    console.error(
      JSON.stringify({
        level: "error",
        event: "server_start_failed",
        message: err instanceof Error ? err.message : String(err),
        timestamp: new Date().toISOString(),
      })
    );
    process.exit(1);
  });
