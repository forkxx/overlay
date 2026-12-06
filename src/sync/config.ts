import type { FirebaseOptions } from 'firebase/app'

/**
 * Lê a configuração do Firebase da variável VITE_FIREBASE_CONFIG.
 * Aceita tanto JSON quanto o trecho que o console do Firebase mostra:
 *   const firebaseConfig = { apiKey: "...", databaseURL: "...", ... };
 */
export function readFirebaseConfig(): FirebaseOptions | null {
  const raw = (import.meta.env.VITE_FIREBASE_CONFIG as string | undefined)?.trim()
  if (!raw) return null

  try {
    const json = JSON.parse(raw)
    if (json && typeof json === 'object') return validate(json)
  } catch {
    // não é JSON puro, tenta extrair chave: "valor"
  }

  const config: Record<string, string> = {}
  const re = /([A-Za-z]+)\s*:\s*["'`]([^"'`]+)["'`]/g
  let m: RegExpExecArray | null
  while ((m = re.exec(raw))) config[m[1]] = m[2]
  return validate(config)
}

function validate(config: Record<string, unknown>): FirebaseOptions | null {
  if (typeof config.apiKey !== 'string' || typeof config.databaseURL !== 'string') {
    console.warn(
      '[overlay] VITE_FIREBASE_CONFIG encontrada, mas sem apiKey/databaseURL. Usando modo local.',
    )
    return null
  }
  return config as FirebaseOptions
}
