export type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
  service?: string;
}

const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

interface LoggerOptions {
  service?: string;
  minLevel?: LogLevel;
  /** Override transport for testing */
  transport?: (entry: LogEntry) => void;
}

function defaultTransport(entry: LogEntry): void {
  const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]${
    entry.service ? ` [${entry.service}]` : ""
  }`;
  const method = entry.level === "error" ? "error" : entry.level === "warn" ? "warn" : "log";
  // eslint-disable-next-line no-console
  console[method](prefix, entry.message, entry.context ?? "");
}

export function createLogger(options: LoggerOptions = {}) {
  const {
    service,
    minLevel = (process.env["LOG_LEVEL"] as LogLevel | undefined) ?? "info",
    transport = defaultTransport,
  } = options;

  function log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    if (LEVELS[level] < LEVELS[minLevel]) return;

    const entry: LogEntry = {
      level,
      message,
      context,
      timestamp: new Date().toISOString(),
      service,
    };

    transport(entry);
  }

  return {
    debug: (msg: string, ctx?: Record<string, unknown>) => log("debug", msg, ctx),
    info: (msg: string, ctx?: Record<string, unknown>) => log("info", msg, ctx),
    warn: (msg: string, ctx?: Record<string, unknown>) => log("warn", msg, ctx),
    error: (msg: string, ctx?: Record<string, unknown>) => log("error", msg, ctx),
    child: (childService: string) =>
      createLogger({ service: childService, minLevel, transport }),
  };
}

export const logger = createLogger({ service: "platform" });
