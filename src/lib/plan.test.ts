import { describe, expect, it } from 'vitest'
import { DEFAULT_VOICES, SAMPLE_ARTICLE } from '../data/voices'
import { editText, monthCells, planPosts } from './plan'

const posts = planPosts('brevalis', DEFAULT_VOICES[0], SAMPLE_ARTICLE.title, SAMPLE_ARTICLE.body, '2027-01-30', 1)

describe('plan', () => {
  it('plans four drafts on consecutive days, across months', () => {
    expect(posts.map((p) => p.date)).toEqual(['2027-01-30', '2027-01-31', '2027-02-01', '2027-02-02'])
    expect(posts.every((p) => p.status === 'Brouillon')).toBe(true)
  })
  it('sends a validated post back to draft when its text changes', () => {
    const validated = { ...posts[0], status: 'Validé' as const }
    expect(editText(validated, validated.text)).toBe(validated)
    expect(editText(validated, 'Autre texte #promo')).toMatchObject({ status: 'Brouillon', text: 'Autre texte promo' })
  })
  it('builds a Monday-first month grid', () => {
    const cells = monthCells(2027, 0) // 1 January 2027 is a Friday
    expect(cells.slice(0, 5)).toEqual([null, null, null, null, 1])
    expect(cells.length % 7).toBe(0)
  })
})
