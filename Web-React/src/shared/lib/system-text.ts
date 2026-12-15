import i18n from '../i18n'

const PREFIXO = 'i18n:'

export function isTextoSistema(valor: string | null | undefined): boolean {
  return !!valor?.startsWith(PREFIXO)
}

export function traduzirTextoSistema(valor: string | null | undefined): string {
  if (!valor || !isTextoSistema(valor)) return valor ?? ''
  const chave = `systemTexts.${valor.slice(PREFIXO.length)}`
  return i18n.exists(chave) ? i18n.t(chave) : valor
}
