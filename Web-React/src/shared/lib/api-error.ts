import { isAxiosError } from 'axios'
import i18n from '../i18n'

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!isAxiosError(error)) return fallback
  const code: unknown = error.response?.data?.code
  if (typeof code !== 'string') return fallback
  const key = `apiErrors.${code}`
  return i18n.exists(key) ? i18n.t(key) : fallback
}
