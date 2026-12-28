type LogLevel = "debug" | "info" | "warn" | "error";

interface LogPayload {
  event: string;
  message?: string;
  [key: string]: unknown;
}

function writeLog(level: LogLevel, payload: LogPayload) {
  const entry = {
    level,
    timestamp: new Date().toISOString(),
    ...payload,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (event: string, data: Record<string, unknown> = {}) => {
    if (process.env.NODE_ENV === "development") writeLog("debug", { event, ...data });
  },
  info: (event: string, data: Record<string, unknown> = {}) => writeLog("info", { event, ...data }),
  warn: (event: string, data: Record<string, unknown> = {}) => writeLog("warn", { event, ...data }),
  error: (event: string, data: Record<string, unknown> = {}) => writeLog("error", { event, ...data }),
};
