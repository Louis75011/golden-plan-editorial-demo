import type { Network, Tone, Voice } from '../data/voices'
import { normalize } from './normalize'

export interface Declination {
  network: Network
  text: string
}

export const NETWORK_LIMITS: Record<Network, number> = {
  LinkedIn: 3000,
  X: 280,
  Facebook: 2000,
  Instagram: 2200,
}

export const charCount = (text: string) => [...text].length

const EMOJI = /[\p{Extended_Pictographic}\uFE0F]/gu
/** A line made only of hashtags, as often pasted at the end of an article. */
const HASHTAG_LINE = /^[ \t]*(#[\p{L}\p{N}_-]+[ \t]*)+$/gmu

/** House rules applied to every text: no hashtag, short hyphen only. */
export function sanitize(text: string): string {
  return text
    .replace(HASHTAG_LINE, '')
    .replace(/[#＃]+(?=[\p{L}\p{N}_])/gu, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
}

export function splitSentences(text: string): string[] {
  const all = text
    .split(/\n\s*\n|\n(?=\s*[-•*▸]\s)/)
    .map((block) => block.replace(/^\s*[-•*▸]\s+/, ''))
    .flatMap((block) => block.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ0-9«])/u))
    .map((s) => s.trim())
    .filter(Boolean)
  // Drop fragments, unless the article is nothing but short sentences.
  const full = all.filter((s) => s.length > 20)
  return full.length > 0 ? full : all
}

const words = (text: string) => text.split(/[\s'’\-,.;:()«»!?]+/)

/** Most frequent meaningful words, ties broken alphabetically. */
export function keywords(text: string, count = 8): string[] {
  const freq = new Map<string, number>()
  for (const raw of words(text)) {
    const key = normalize(raw)
    if (!key || key.length < 5 || /^\d+$/.test(key)) continue
    freq.set(key, (freq.get(key) ?? 0) + 1)
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, count)
    .map(([k]) => k)
}

/** Key sentences: keyword density, client's preferred words, figures; returned in original order. */
export function keySentences(text: string, count: number, prefer = ''): string[] {
  const keys = new Set(keywords(text))
  const liked = new Set(words(prefer).map(normalize).filter(Boolean))
  return splitSentences(text)
    .map((s, i) => {
      const terms = words(s).map(normalize).filter((w) => w !== null)
      const density = (terms.filter((w) => keys.has(w)).length / Math.max(terms.length, 1)) * 10
      const preferred = terms.filter((w) => liked.has(w)).length * 1.5
      return { s, i, score: density + preferred + (/\d/.test(s) ? 2 : 0) + (i === 0 ? 0.5 : 0) }
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, count)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s)
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function parseBans(rules: string): [string, string][] {
  return rules
    .split('\n')
    .map((line) => line.split('>').map((part) => part.trim()))
    .filter(([bad]) => Boolean(bad))
    .map(([bad, good]) => [bad, good ?? ''])
}

/** Replace banned words by the preferred ones, keeping capitalisation. */
export function applyBans(text: string, rules: string): string {
  let out = text
  for (const [bad, good] of parseBans(rules)) {
    const re = new RegExp(`(?<![\\p{L}])${escapeRegExp(bad)}(s|es)?(?![\\p{L}])`, 'giu')
    out = out.replace(re, (m: string, plural?: string) => {
      const word = good && plural && !/[sx]$/i.test(good) ? `${good}s` : good
      return word && m[0] !== m[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word
    })
  }
  return out.replace(/ {2,}/g, ' ')
}

/** Cut at a word boundary. */
export function truncate(text: string, max: number): string {
  if (charCount(text) <= max) return text
  const cut = [...text].slice(0, max - 1).join('')
  const at = cut.lastIndexOf(' ')
  return (at > 0 ? cut.slice(0, at) : cut).replace(/[\s,;:-]+$/, '') + '…'
}

const SENTENCES = { court: 1, moyen: 2, long: 3 }

const TONES: Record<Tone, { intro: string; question: string; emoji: [string, string, string] }> = {
  enthousiaste: { intro: 'Vu sur le terrain :', question: 'Et dans votre atelier, ça donne quoi ? Racontez-nous en commentaire.', emoji: ['🔧', '💡', '👋'] },
  sobre: { intro: 'À retenir :', question: 'Votre avis nous intéresse : les commentaires sont ouverts.', emoji: ['◆', '◆', '◆'] },
  pedagogique: { intro: 'On vous explique simplement :', question: 'Une question sur votre site ? Posez-la en commentaire, nous répondons.', emoji: ['🔎', '🌿', '🙂'] },
}

/**
 * Deterministic declination of one article into four posts in the client's voice.
 * No AI involved: sentence extraction and templates.
 */
export function decline(title: string, body: string, voice: Voice): Declination[] {
  const cleanTitle = sanitize(title).trim()
  const cleanBody = sanitize(body)
  const n = SENTENCES[voice.length]
  const more = keySentences(cleanBody, n + 1, voice.prefer)
  const short = keySentences(cleanBody, n, voice.prefer)
  const lead = keySentences(cleanBody, 1, voice.prefer)[0] ?? ''
  const tone = TONES[voice.tone]
  const e = (i: 0 | 1 | 2) => (voice.emojis ? `${tone.emoji[i]} ` : '')

  const posts: [Network, string][] = [
    ['LinkedIn', [`${e(0)}${cleanTitle}`, '', tone.intro, ...more.map((s) => `- ${s}`), '', voice.cta].join('\n')],
    ['X', `${e(1)}${cleanTitle} - ${lead}`],
    ['Facebook', [`${e(2)}${cleanTitle}`, '', short.join(' '), '', tone.question, voice.cta].join('\n')],
    ['Instagram', [`${e(0)}${cleanTitle}`, '', ...short.map((s) => truncate(s, 140)), '', 'Lien dans la bio.'].join('\n')],
  ]

  return posts.map(([network, raw]) => {
    let text = sanitize(applyBans(raw, voice.ban))
    if (!voice.emojis) text = text.replace(EMOJI, '').replace(/^ +/gm, '')
    return { network, text: truncate(text.trim(), NETWORK_LIMITS[network]) }
  })
}
