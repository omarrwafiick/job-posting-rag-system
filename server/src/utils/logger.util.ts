import pino from "pino";

const baseLogger = pino({
  level: process.env.LOG_LEVEL || "info",
});

function write(level: pino.Level, msg: string, data?: object) {
  if (data) {
    baseLogger[level](data, msg);
  } else {
    baseLogger[level](msg);
  }
}

export const logger = {
  info: <T extends object>(msg: string, data?: T) => write("info", msg, data),
  warn: <T extends object>(msg: string, data?: T) => write("warn", msg, data),
  error: <T extends object>(msg: string, data?: T) => write("error", msg, data),
};
