/** Typed text as a sentence, so it can be followed by another one. */
export const asSentence = (text: string) => {
  const trimmed = text.trim()
  return !trimmed || /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`
}
