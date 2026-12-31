import { createApp } from "./app";
import { closeDatabasePool } from "./config/database";
import { env } from "./config/env";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(
    JSON.stringify({
      level: "info",
      event: "backend_server_started",
      env: env.NODE_ENV,
      port: env.PORT,
      timestamp: new Date().toISOString(),
    })
  );
});

async function shutdown(signal: string) {
  console.log(
    JSON.stringify({
      level: "info",
      event: "backend_shutdown_initiated",
      signal,
      timestamp: new Date().toISOString(),
    })
  );

  server.close(async () => {
    await closeDatabasePool();
    process.exit(0);
  });
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
