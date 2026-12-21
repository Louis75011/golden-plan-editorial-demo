import { DEFAULT_VOICES, NETWORKS, SAMPLE_ARTICLE, type Network, type Voice } from '../data/voices'
import { decline, sanitize } from './editorial'

export type PostStatus = 'Brouillon' | 'À corriger' | 'Validé'
export const STATUSES: PostStatus[] = ['Brouillon', 'À corriger', 'Validé']
/** Status is always shown with a mark and a label, never by colour alone. */
export const STATUS_MARK: Record<PostStatus, string> = { Brouillon: '○', 'À corriger': '!', Validé: '✓' }

export const STATUS_STYLE: Record<PostStatus, string> = {
  Brouillon: 'bg-white text-ink border-[#8d9088] border-dashed',
  'À corriger': 'bg-warm-soft text-warm border-warm',
  Validé: 'bg-lime-soft text-ink border-olive',
}

export interface Post {
  id: string
  clientId: string
  network: Network
  date: string // YYYY-MM-DD
  text: string
  status: PostStatus
  note: string
}

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Parse YYYY-MM-DD as a local date (not UTC). */
export function fromIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Month grid, Monday first: day numbers, null outside the month. */
export function monthCells(year: number, month: number): (number | null)[] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1
    return day >= 1 && day <= days ? day : null
  })
}

/** One draft per network, on consecutive days. */
export function planPosts(clientId: string, voice: Voice, title: string, body: string, start: string, stamp: number): Post[] {
  const base = fromIso(start)
  return decline(title, body, voice).map((d, i) => ({
    id: `post-${stamp}-${i}`,
    clientId,
    network: d.network,
    date: isoDate(new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)),
    text: d.text,
    status: 'Brouillon',
    note: '',
  }))
}

/** A text changed after validation goes back to draft: what was validated is what gets published. */
export function editText(post: Post, raw: string): Post {
  const text = sanitize(raw)
  if (text === post.text) return post
  return { ...post, text, status: post.status === 'Validé' ? 'Brouillon' : post.status }
}

/** A few posts already planned in the current month. */
export function seedPosts(today = new Date()): Post[] {
  const plan: [client: number, day: number, network: number, status: PostStatus][] = [
    [0, 5, 0, 'Validé'],
    [1, 7, 0, 'Validé'],
    [2, 12, 3, 'À corriger'],
    [0, 19, 2, 'Brouillon'],
    [2, 26, 1, 'Brouillon'],
  ]
  return plan.map(([c, day, n, status], i) => {
    const voice = DEFAULT_VOICES[c]
    const post = decline(SAMPLE_ARTICLE.title, SAMPLE_ARTICLE.body, voice).find((d) => d.network === NETWORKS[n])!
    return {
      id: `seed-${i}`,
      clientId: voice.id,
      network: post.network,
      date: isoDate(new Date(today.getFullYear(), today.getMonth(), day)),
      text: post.text,
      status,
      note: status === 'À corriger' ? 'Raccourcir l’accroche et vérifier le chiffre cité.' : '',
    }
  })
}
