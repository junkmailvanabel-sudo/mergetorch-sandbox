type LogLevel = "debug" | "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

export function log(level: LogLevel, message: string, context: LogContext = {}): void {
  const entry = JSON.stringify({
    level,
    message,
    ...context,
    timestamp: new Date().toISOString()
  });

  if (level === "error" || level === "warn") {
    process.stderr.write(entry + "\n");
  } else {
    process.stdout.write(entry + "\n");
  }
}
