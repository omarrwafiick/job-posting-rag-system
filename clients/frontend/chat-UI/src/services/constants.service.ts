const apiBaseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export class ConstantsService {
  static readonly APP_CONFIG = {
    apiUrl: `${apiBaseUrl}`,
    isApiConfigured: apiBaseUrl.length > 0,
  } as const
}
