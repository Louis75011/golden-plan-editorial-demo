import { useState } from 'react'
import type { Voice } from '../data/voices'
import { fromIso, isoDate, monthCells, STATUS_MARK, STATUS_STYLE, STATUSES, type Post } from '../lib/plan'

const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.']

interface Props {
  /** First day of the displayed month. */
  month: Date
  onMonth: (d: Date) => void
  posts: Post[]
  voices: Voice[]
  openId: string | null
  onOpen: (id: string) => void
}

export function Calendar({ month, onMonth, posts, voices, openId, onOpen }: Props) {
  const y = month.getFullYear()
  const m = month.getMonth()
  const [today] = useState(() => isoDate(new Date()))
  const inMonth = posts.filter((p) => p.date.startsWith(isoDate(month).slice(0, 7))).sort((a, b) => a.date.localeCompare(b.date))

  const chip = (p: Post) => {
    const name = voices.find((v) => v.id === p.clientId)?.name ?? p.clientId
    return (
      <button
        key={p.id}
        type="button"
        onClick={() => onOpen(p.id)}
        aria-pressed={openId === p.id}
        aria-label={`${fromIso(p.date).toLocaleDateString('fr-FR')}, ${name}, ${p.network}, ${p.status}`}
        title={`${name} - ${p.network} - ${p.status}`}
        className={`flex w-full min-w-0 items-center gap-1 rounded border px-1 py-1 text-left text-[11px] leading-tight hover:border-ink aria-pressed:ring-2 aria-pressed:ring-ink ${STATUS_STYLE[p.status]}`}
      >
        <span className="font-bold" aria-hidden="true">{STATUS_MARK[p.status]}</span>
        <span className="truncate">{p.network} · {name.split(' ')[0]}</span>
      </button>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button type="button" className="btn-ghost" onClick={() => onMonth(new Date(y, m - 1, 1))} aria-label="Mois précédent">‹</button>
          <p className="min-w-36 text-center font-semibold first-letter:uppercase" aria-live="polite">
            {month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
          </p>
          <button type="button" className="btn-ghost" onClick={() => onMonth(new Date(y, m + 1, 1))} aria-label="Mois suivant">›</button>
        </div>
        <ul className="flex flex-wrap gap-2 text-xs" aria-label="Légende">
          {STATUSES.map((s) => <li key={s} className={`rounded border px-1.5 py-0.5 ${STATUS_STYLE[s]}`}>{STATUS_MARK[s]} {s}</li>)}
        </ul>
      </div>

      <div className="mt-3 hidden grid-cols-7 gap-1 md:grid">
        {WEEKDAYS.map((d) => <div key={d} className="px-1 text-xs font-semibold text-muted">{d}</div>)}
        {monthCells(y, m).map((day, i) => {
          const date = day ? isoDate(new Date(y, m, day)) : ''
          return (
            <div key={i} className={`min-h-20 min-w-0 rounded-lg border p-1 ${day ? 'border-line bg-white' : 'border-transparent'} ${date === today ? 'ring-2 ring-ink' : ''}`}>
              {day && <p className="px-1 text-xs text-muted">{day}{date === today && <span className="sr-only"> (aujourd’hui)</span>}</p>}
              <div className="space-y-1">{inMonth.filter((p) => p.date === date).map(chip)}</div>
            </div>
          )
        })}
      </div>

      {/* Phone: a list is easier to read than a 7-column grid. */}
      <ol className="mt-3 space-y-2 md:hidden">
        {inMonth.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-xs text-muted">{fromIso(p.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
            {chip(p)}
          </li>
        ))}
      </ol>
      {inMonth.length === 0 && <p className="mt-3 text-sm text-muted">Aucune publication ce mois-ci.</p>}
    </div>
  )
}
