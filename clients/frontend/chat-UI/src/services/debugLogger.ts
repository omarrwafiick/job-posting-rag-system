const loggingEnabled = import.meta.env.MODE !== 'production'

export const debugLogger = {
  debug(message: string, details?: Record<string, unknown>) {
    if (loggingEnabled) {
      console.debug(`[chat-ui] ${message}`, details ?? '')
    }
  },

  error(message: string, details?: Record<string, unknown>) {
    if (loggingEnabled) {
      console.error(`[chat-ui] ${message}`, details ?? '')
    }
  },
}
