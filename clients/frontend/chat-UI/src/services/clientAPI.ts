import axios, { type Method } from 'axios'
import { debugLogger } from './debugLogger'

export class clientAPI {
  private readonly headers: Record<string, string> = {}
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  setHeader(key: string, value: string): void {
    this.headers[key] = value
  }

  async request<T>(url: string, body?: unknown, method: Method = 'POST'): Promise<T> {
    const requestUrl = `${this.baseUrl}${url}`
    debugLogger.debug('Sending API request', { method, url: requestUrl })

    try {
      const response = await axios.request<T>({
        url: requestUrl,
        method,
        headers: this.headers,
        data: body,
      })

      debugLogger.debug('API request succeeded', {
        method,
        url: requestUrl,
        status: response.status,
      })
      return response.data
    } catch (error) {
      debugLogger.error('API request failed', {
        method,
        url: requestUrl,
        status: axios.isAxiosError(error) ? error.response?.status : undefined,
        message: error instanceof Error ? error.message : 'Unknown request error',
      })
      throw error
    }
  }
}
