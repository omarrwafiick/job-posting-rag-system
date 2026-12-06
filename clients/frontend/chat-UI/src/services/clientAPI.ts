import axios, { type Method } from 'axios'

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
    try {
      const response = await axios.request<T>({
        url: requestUrl,
        method,
        headers: this.headers,
        data: body,
      })

      return response.data
    } catch (error) {
      throw error
    }
  }
}
