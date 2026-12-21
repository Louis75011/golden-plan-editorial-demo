import { describe, expect, it } from 'vitest'
import { DEFAULT_VOICES } from '../data/voices'
import { CSV_HEADERS, csvCell, postsToCsv } from './csv'
import { seedPosts } from './plan'

describe('csvCell', () => {
  it('quotes separators, quotes and newlines', () => {
    expect(csvCell('a;b')).toBe('"a;b"')
    expect(csvCell('dit "oui"')).toBe('"dit ""oui"""')
    expect(csvCell('ligne\nsuivante')).toBe('"ligne\nsuivante"')
  })
  it('neutralises formula injection, even after leading spaces', () => {
    for (const bad of ['=SOMME(A1)', '+1', '-1', '@cmd', '  =1', '\t=1']) {
      expect(csvCell(bad).replace(/^"/, '').startsWith("'")).toBe(true)
    }
  })
})

describe('postsToCsv', () => {
  const posts = seedPosts(new Date(2027, 0, 4))
  const csv = postsToCsv([...posts].reverse(), DEFAULT_VOICES)

  it('starts with a BOM and the header row', () => {
    expect(csv.startsWith('\uFEFF' + CSV_HEADERS.join(';'))).toBe(true)
  })
  it('sorts by date and uses client names', () => {
    const lines = csv.split('\r\n')
    expect(lines[1].startsWith('2027-01-05;Brevalis Industrie;LinkedIn;Validé;')).toBe(true)
    expect(lines.filter((l) => l.startsWith('2027-01-'))).toHaveLength(posts.length)
  })
})
