import { useEffect, useState, type ReactNode } from 'react'
import QRCode from 'qrcode'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      {children}
    </div>
  )
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track" aria-hidden />
      <span>{label}</span>
    </label>
  )
}

export function CopyField({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      window.prompt('Copie o link:', value)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="copy-field">
      {label && <span className="field-label">{label}</span>}
      <div className="row">
        <input className="input grow mono" readOnly value={value} onFocus={(e) => e.target.select()} />
        <button className="btn" onClick={copy}>{copied ? '✓ Copiado' : 'Copiar'}</button>
      </div>
    </div>
  )
}

export function QrCode({ value, size = 180 }: { value: string; size?: number }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    QRCode.toDataURL(value, { width: size, margin: 1 }).then(setSrc).catch(() => setSrc(''))
  }, [value, size])
  return src ? <img className="qr" src={src} width={size} height={size} alt="QR code do painel" /> : null
}
