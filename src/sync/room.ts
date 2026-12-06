const KEY = 'overlay:sala'

/** Código aleatório e difícil de adivinhar: funciona como a "senha" da sua sala. */
export function generateRoomId(): string {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(20))
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

export function isValidRoomId(id: string | null | undefined): id is string {
  return !!id && /^[a-z0-9]{16,64}$/.test(id)
}

export function getSavedRoom(): string | null {
  const saved = localStorage.getItem(KEY)
  return isValidRoomId(saved) ? saved : null
}

export function saveRoom(id: string) {
  localStorage.setItem(KEY, id)
}

export function roomPath(room: string, moduleId: string) {
  return `salas/${room}/modulos/${moduleId}`
}

/** Outros dados da sala: aparencia, times, automacoes, comandos, obs, lider */
export function roomData(room: string, key: string) {
  return `salas/${room}/${key}`
}

/** URL base do site (funciona tanto local quanto no GitHub Pages) */
export function siteBase() {
  return window.location.origin + window.location.pathname
}

export function panelUrl(room: string) {
  return `${siteBase()}#/?sala=${room}`
}

/** Link que dispara uma ação (botão do Stream Deck, atalho do celular). */
export function actionUrl(room: string, actionId: string) {
  return `${siteBase()}#/acao/${actionId}?sala=${room}`
}

export function overlayUrl(room: string, overlayId: string) {
  return `${siteBase()}#/overlay/${overlayId}?sala=${room}`
}
