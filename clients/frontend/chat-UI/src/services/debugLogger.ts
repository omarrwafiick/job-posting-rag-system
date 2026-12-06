const loggingEnabled = import.meta.env.MODE !== 'production'

function writeLog(
  level: 'debug' | 'error',
  message: string,
  context?: Record<string, unknown>,
): void {
  if (!loggingEnabled) {
    return
  }

  const record = {
    timestamp: new Date().toISOString(),
    level,
    service: 'chat-ui',
    message,
    ...(context ? { context } : {}),
  }

  const output = level === 'error' ? console.error : console.debug
  output(JSON.stringify(record))
}

export const debugLogger = {
  debug(message: string, details?: Record<string, unknown>) {
    writeLog('debug', message, details)
  },

  error(message: string, details?: Record<string, unknown>) {
    writeLog('error', message, details)
  },
}
