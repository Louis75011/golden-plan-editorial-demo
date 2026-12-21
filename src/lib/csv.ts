import type { Voice } from '../data/voices'
import type { Post } from './plan'

/** RFC 4180 cell escaping, with a guard against spreadsheet formula injection. */
export function csvCell(value: string): string {
  let s = value
  if (/^\s*[=+\-@＝＋－＠]|^[\t\r\n]/.test(s)) s = `'${s}`
  if (/[";\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`
  return s
}

export const CSV_HEADERS = ['Date', 'Client', 'Réseau', 'Statut', 'Texte', 'Note de correction']

/** Semicolon-separated CSV (French Excel default), with BOM for accents. */
export function postsToCsv(posts: Post[], voices: Voice[]): string {
  const rows = [...posts]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) =>
      [p.date, voices.find((v) => v.id === p.clientId)?.name ?? p.clientId, p.network, p.status, p.text, p.note]
        .map(csvCell)
        .join(';'),
    )
  return '\uFEFF' + [CSV_HEADERS.join(';'), ...rows].join('\r\n') + '\r\n'
}

export function downloadCsv(csv: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
