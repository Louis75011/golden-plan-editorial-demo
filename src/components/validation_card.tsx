import { useState } from 'react'
import { charCount, NETWORK_LIMITS } from '../lib/editorial'
import { fromIso, STATUS_MARK, STATUS_STYLE, type Post } from '../lib/plan'
import { IconCheck, IconEdit } from './icons'

interface Props {
  post: Post
  clientName: string
  onText: (text: string) => void
  onValidate: () => void
  onReject: (note: string) => void
}

/** Simulated chat validation card, in the style of a Telegram bot message. Nothing is sent. */
export function ValidationCard({ post, clientName, onText, onValidate, onReject }: Props) {
  const [note, setNote] = useState(post.note)
  const chars = charCount(post.text)
  const limit = NETWORK_LIMITS[post.network]
  const over = chars > limit

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-line bg-[#e4e8dc] p-3" aria-label="Carte de validation (simulation)">
      <p className="mb-2 text-center text-xs font-semibold text-ink-2">Validation façon Telegram - simulation, aucun message n’est envoyé</p>
      <div className="rounded-2xl rounded-bl-sm bg-white p-3 shadow-sm">
        <p className="text-sm font-bold">Bot de validation</p>
        <p className="text-sm">{clientName} - {post.network} - {fromIso(post.date).toLocaleDateString('fr-FR')}</p>
        <p className={`mt-1 inline-block rounded border px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[post.status]}`} role="status">
          {STATUS_MARK[post.status]} {post.status}
        </p>
        <label htmlFor="v-text" className="label mt-2">Texte à relire</label>
        <textarea id="v-text" className="field min-h-44 text-sm" value={post.text} onChange={(e) => onText(e.target.value)} />
        <p className={`text-right text-xs ${over ? 'font-bold text-hot' : 'text-muted'}`}>{over && '⚠ Trop long : '}{chars} / {limit} caractères</p>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" className="btn-primary" onClick={onValidate} disabled={over || !post.text.trim()}><IconCheck /> Valider</button>
        <button type="button" className="btn-ghost" onClick={() => onReject(note.trim() || 'Relecture demandée.')}><IconEdit /> À corriger</button>
      </div>
      <label htmlFor="v-note" className="sr-only">Note de correction</label>
      <input id="v-note" className="field mt-2 text-sm" placeholder="Note de correction (facultatif)" value={note} onChange={(e) => setNote(e.target.value)} />
      {post.status !== 'Brouillon' && (
        <p className="mt-2 ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-ink px-3 py-2 text-sm text-white">
          {post.status === 'Validé' ? '✓ Validé, vous pouvez programmer.' : `! À corriger : ${post.note}`}
        </p>
      )}
    </section>
  )
}
