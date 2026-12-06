/**
 * Números com largura fixa por algarismo: o timer e os placares não "pulam" quando o valor muda.
 * Cada dígito fica numa caixa da mesma largura; ":" "." e letras ficam com a largura natural.
 */
export function Num({ value, className }: { value: string | number; className?: string }) {
  const text = String(value)
  return (
    <span className={`num ${className ?? ''}`} aria-label={text}>
      {Array.from(text).map((ch, i) =>
        ch >= '0' && ch <= '9' ? (
          <span key={i} className="dg" aria-hidden>{ch}</span>
        ) : (
          <span key={i} aria-hidden>{ch}</span>
        ),
      )}
    </span>
  )
}
