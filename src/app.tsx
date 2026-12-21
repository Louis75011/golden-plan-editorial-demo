import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Calendar } from './components/calendar'
import { IconDownload, IconReset } from './components/icons'
import { ValidationCard } from './components/validation_card'
import { VoiceCard } from './components/voice_card'
import { DEFAULT_VOICES, SAMPLE_ARTICLE, type Voice } from './data/voices'
import { downloadCsv, postsToCsv } from './lib/csv'
import { charCount, decline, NETWORK_LIMITS, sanitize } from './lib/editorial'
import { editText, fromIso, isoDate, planPosts, seedPosts, type Post } from './lib/plan'
import { loadState, saveState } from './lib/storage'

interface State {
  title: string
  body: string
  clientId: string
  voices: Voice[]
  posts: Post[]
  /** Month the demo posts were generated for (YYYY-MM). */
  seededFor: string
}

const currentMonth = () => isoDate(new Date()).slice(0, 7)

const initialState = (): State => ({
  ...SAMPLE_ARTICLE,
  clientId: DEFAULT_VOICES[0].id,
  voices: DEFAULT_VOICES,
  posts: seedPosts(),
  seededFor: currentMonth(),
})

/** Saved input from an earlier month would leave this month's calendar empty: start afresh. */
function restore(): State {
  const fresh = initialState()
  const saved = loadState(fresh)
  return saved.seededFor === fresh.seededFor ? saved : fresh
}

const tomorrow = () => {
  const d = new Date()
  return isoDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))
}
const firstOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)

export default function App() {
  const [state, setState] = useState<State>(restore)
  const [start, setStart] = useState(tomorrow)
  const [month, setMonth] = useState(() => firstOfMonth(new Date()))
  const [openId, setOpenId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const cardRef = useRef<HTMLDivElement>(null)
  const { title, body, clientId, voices, posts } = state
  const voice = voices.find((v) => v.id === clientId) ?? voices[0]
  const open = posts.find((p) => p.id === openId) ?? null

  useEffect(() => saveState(state), [state])
  useEffect(() => {
    if (openId) cardRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [openId])

  const declinations = useMemo(() => (title.trim() && body.trim() ? decline(title, body, voice) : []), [title, body, voice])

  const set = (patch: Partial<State>) => {
    setState((s) => ({ ...s, ...patch }))
    setNotice('')
  }
  const updatePost = (id: string, change: (p: Post) => Post) =>
    setState((s) => ({ ...s, posts: s.posts.map((p) => (p.id === id ? change(p) : p)) }))

  const addToCalendar = () => {
    const created = planPosts(voice.id, voice, title, body, start, Date.now())
    setState((s) => ({ ...s, posts: [...s.posts, ...created] }))
    setMonth(firstOfMonth(fromIso(start)))
    setOpenId(created[0].id)
    setNotice(`✓ ${created.length} brouillons ajoutés pour ${voice.name}. La première carte de validation est ouverte plus bas.`)
  }

  const reset = () => {
    if (!window.confirm('Réinitialiser la démo ? L’article, les fiches de voix et le calendrier reviendront à leur état de départ.')) return
    setState(initialState())
    setStart(tomorrow())
    setMonth(firstOfMonth(new Date()))
    setOpenId(null)
    setNotice('')
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <p className="font-display text-xl font-bold leading-none sm:text-2xl">
            Plan éditorial <span className="text-lime">·</span> <span className="font-semibold text-[#d6d8d0]">démo</span>
          </p>
          <button type="button" onClick={reset} className="btn border border-white/40 text-white hover:bg-white/10">
            <IconReset /> Réinitialiser
          </button>
        </div>
      </header>
      <p className="border-b border-ink/10 bg-lime-soft px-4 py-1.5 text-center text-sm font-semibold">Démonstrateur - données fictives</p>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-5">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Un article, quatre réseaux, la voix de chaque client</h1>
          <p className="mt-1 text-ink-2">Rien ne part sans validation humaine.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
          <Step n={1} title="Coller un article">
            <div>
              <label htmlFor="a-title" className="label">Titre</label>
              <input id="a-title" className="field" value={title} onChange={(e) => set({ title: e.target.value })} />
            </div>
            <div>
              <label htmlFor="a-body" className="label">Texte</label>
              <textarea id="a-body" className="field min-h-72" value={body} onChange={(e) => set({ body: e.target.value })} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-ghost" onClick={() => set({ title: '', body: '' })}>Vider</button>
              <button type="button" className="btn-ghost" onClick={() => set(SAMPLE_ARTICLE)}>Article d’exemple</button>
            </div>
          </Step>

          <Step n={2} title="Choisir un client">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Clients fictifs">
              {voices.map((v) => (
                <button key={v.id} type="button" className="chip" aria-pressed={v.id === voice.id} onClick={() => set({ clientId: v.id })}>
                  {v.id === voice.id && <span aria-hidden="true" className="mr-1">✓</span>}{v.name}
                </button>
              ))}
            </div>
            <VoiceCard voice={voice} onChange={(patch) => set({ voices: voices.map((v) => (v.id === voice.id ? { ...v, ...patch } : v)) })} />
          </Step>
        </div>

        <Step n={3} title={`Déclinaisons pour ${voice.name}`}>
          {declinations.length === 0 ? (
            <p className="text-sm text-muted">Saisissez un titre et un texte pour voir les quatre publications.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {declinations.map((d) => (
                <article key={d.network} className="rounded-xl border border-line bg-paper p-3">
                  <header className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{d.network}</h3>
                    <span className="text-xs text-muted tabular-nums">{charCount(d.text)} / {NETWORK_LIMITS[d.network]} caractères</span>
                  </header>
                  <p className="break-words whitespace-pre-line text-sm leading-relaxed">{d.text}</p>
                </article>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label htmlFor="start" className="label">Première publication le</label>
              <input id="start" type="date" className="field" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <button type="button" className="btn-accent" onClick={addToCalendar} disabled={declinations.length === 0 || !start}>Ajouter au calendrier</button>
          </div>
          {notice && <p role="status" className="text-sm font-semibold text-olive">{notice}</p>}
          <p className="text-xs text-muted">Déclinaison par règles : phrases clés de l’article puis gabarits par réseau. Aucun modèle d’IA n’est appelé.</p>
        </Step>

        <Step n={4} title="Calendrier et validation">
          <Calendar month={month} onMonth={setMonth} posts={posts} voices={voices} openId={openId} onOpen={setOpenId} />
          <div ref={cardRef}>
            {open ? (
              <ValidationCard
                key={open.id}
                post={open}
                clientName={voices.find((v) => v.id === open.clientId)?.name ?? open.clientId}
                onText={(text) => updatePost(open.id, (p) => editText(p, text))}
                onValidate={() => updatePost(open.id, (p) => ({ ...p, text: sanitize(p.text), status: 'Validé', note: '' }))}
                onReject={(note) => updatePost(open.id, (p) => ({ ...p, status: 'À corriger', note: sanitize(note) }))}
              />
            ) : (
              <p className="text-sm text-muted">Touchez une publication du calendrier pour ouvrir sa carte de validation.</p>
            )}
          </div>
          <button type="button" className="btn-primary" onClick={() => downloadCsv(postsToCsv(posts, voices), 'plan_editorial.csv')} disabled={posts.length === 0}>
            <IconDownload /> Exporter le plan en CSV
          </button>
        </Step>
      </main>

      <footer className="border-t border-line bg-white">
        <p className="mx-auto max-w-6xl px-4 py-4 text-center text-sm text-muted">Démonstrateur réalisé par Arx Systema - données fictives</p>
      </footer>
    </div>
  )
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="card min-w-0 space-y-3" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="flex items-center gap-2 text-2xl font-bold">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ink text-base text-lime" aria-hidden="true">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}
