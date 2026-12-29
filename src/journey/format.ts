const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx']

/** Short and readable: at most three digits and a letter. */
export function num(n: number): string {
  if (n < 1000) return String(Math.round(n))
  const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(n) / 3))
  const v = n / 1000 ** tier
  return v.toFixed(v < 10 ? 1 : 0) + SUFFIXES[tier]
}

/** A share of all the time as hours: every journey has a hundred of them. Slowing the Meteor makes everything take fewer, so the numbers stay readable. */
export const span = (share: number): string => (share > 0 && share < 0.01 ? '<1 h' : `${num(share * 100)} h`)

/** Steps gained or lost. */
export const steps = (n: number): string => `${n > 0 ? '+' : '−'}${Math.abs(n)} ${Math.abs(n) === 1 ? 'step' : 'steps'}`

/** How many times shorter something got. */
export const times = (f: number): string => `÷${f < 10 ? f.toFixed(1).replace(/\.0$/, '') : num(f)}`

/** Hours left, never more than there really are: 94.9 is not yet 95. */
export const spare = (share: number): string => `${Math.floor(share * 100 + 1e-6)} h`

export function clock(seconds: number): string {
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
