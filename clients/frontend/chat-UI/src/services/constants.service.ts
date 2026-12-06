const apiBaseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export class ConstantsService {
  static readonly APP_CONFIG = {
    apiBaseUrl,
    apiUrl: `${apiBaseUrl}/api/v1/`,
    initialThreadId: 1,
    isApiConfigured: apiBaseUrl.length > 0,
  } as const
}
