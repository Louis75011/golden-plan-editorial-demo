import { describe, expect, it } from 'vitest'
import { DEFAULT_VOICES, SAMPLE_ARTICLE } from '../data/voices'
import { applyBans, charCount, decline, keySentences, NETWORK_LIMITS, sanitize } from './editorial'

const [brevalis, valorme] = DEFAULT_VOICES
const { title, body } = SAMPLE_ARTICLE
const all = (t: string, b: string, v = brevalis) => decline(t, b, v).map((p) => p.text).join('\n')

describe('decline', () => {
  it('produces the four networks within their limits, deterministically', () => {
    for (const voice of DEFAULT_VOICES) {
      const posts = decline(title, body, voice)
      expect(posts.map((p) => p.network)).toEqual(['LinkedIn', 'X', 'Facebook', 'Instagram'])
      for (const p of posts) expect(charCount(p.text)).toBeLessThanOrEqual(NETWORK_LIMITS[p.network])
      expect(decline(title, body, voice)).toEqual(posts)
    }
  })

  it('never writes a hashtag or a long dash, even if the article has some', () => {
    const text = all('Chaleur — le #gisement', `${body}\n\nUn bilan – simple – suffit à lancer la #décarbonation du site.\n\n#Industrie #Énergie`)
    expect(text).not.toMatch(/[#—–]/)
  })

  it('removes emojis for a client who refuses them', () => {
    expect(all(title, body, valorme)).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  it('replaces banned words, including in the title', () => {
    const text = all('Une offre révolutionnaire', body, valorme)
    expect(text.toLowerCase()).not.toContain('révolutionnaire')
    expect(text).toContain('fiable')
  })

  it('follows the edited voice card', () => {
    const edited = { ...brevalis, cta: 'Appelez le bureau.', tone: 'sobre' as const }
    expect(all(title, body, edited)).toContain('Appelez le bureau.')
    expect(all(title, body, edited)).toContain('À retenir :')
  })
})

describe('helpers', () => {
  it('sanitize keeps ordinary text', () => {
    expect(sanitize('Le C# et le n° 3 - ok')).toBe('Le C# et le n° 3 - ok')
  })
  it('applyBans keeps capitalisation and handles plurals', () => {
    expect(applyBans('Révolutionnaire et révolutionnaires', 'révolutionnaire > éprouvé')).toBe('Éprouvé et éprouvés')
  })
  it('handles a bulleted list without doubling the dashes', () => {
    const list = 'Nos priorités :\n\n- réduire la consommation de 20 %\n- moderniser les lignes de production'
    expect(all('Feuille de route', list)).not.toContain('- -')
  })
  it('keeps the text of a very short article', () => {
    for (const p of decline('Titre', 'Court.', brevalis)) expect(p.text).toContain('Court.')
  })
  it('keySentences favours the preferred words of the client', () => {
    const text = 'Le premier sujet concerne les bureaux et leur accueil. Le second sujet concerne la fonderie et ses moules.'
    expect(keySentences(text, 1, 'fonderie, moules')[0]).toContain('fonderie')
  })
})
