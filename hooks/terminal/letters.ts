// Big letters, five pixels high and as wide as they need: their rows from the
// top, each a digit in base 32 whose bits are its pixels.
const LETTERS: Readonly<Record<string, string>> = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: 'hrlhh',
  N: '9db99', O: '75557', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: 'hhlrh', X: '55255', Y: '55222', Z: '71247',
  0: '25552', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71122', 8: '75757', 9: '75716',
  ' ': '20000', '.': '00001', ',': '00012', '!': '11101', '?': '61202', "'": '11000', '-': '00300', '%': '51245', '/': '11244', '›': '42124', '✓': '01520', '♥': 'avve4',
}
export const rowsOfLetter = (char: string) => [...(LETTERS[char.normalize('NFD')[0] ?? ''] ?? '0')].map(digit => parseInt(digit, 32))
export const widthOf = (char: string) => 32 - Math.clz32(Math.max(...rowsOfLetter(char)))

// A text in big letters in the middle of the stage, on one line or on two, as large as
// there is room for: each of its pixels up to three of the stage's wide and high, and at
// most twice as much one way as the other. Answers whether a pixel of the stage is one of
// its own; where the text does not fit, none is.
export function lettering(text: string, W: number, H: number) {
  const wideOf = (line: string) => [...line].reduce((sum, char) => sum + widthOf(char) + 1, -1)
  // An accent stands over its letter.
  const over = text === text.normalize('NFD') ? 0 : 3
  const widest = (lines: string[]) => Math.max(...lines.map(wideOf))
  const tallOf = (lines: string[]) => 6 * lines.length - 1 + over
  const scaleOf = (lines: string[]): [number, number] => {
    const kx = Math.min(3, Math.floor((W - 2) / widest(lines)))
    const ky = Math.min(3, Math.floor((H > 8 ? H - 3 : H) / tallOf(lines)))
    return [Math.min(kx, 2 * ky), Math.min(ky, 2 * kx)]
  }
  const areaOf = (lines: string[]) => scaleOf(lines).reduce((x, y) => x * y)
  const halves = [...text.matchAll(/ /g)].map(({ index }) => [text.slice(0, index), text.slice(index + 1)])
  const lines = [[text], ...halves].reduce((best, next) => {
    const more = areaOf(next) - areaOf(best)
    return more > 0 || (!more && best.length > 1 && widest(next) < widest(best)) ? next : best
  })
  const [kx, ky] = scaleOf(lines)
  const lit = new Set<number>()
  lines.forEach((line, row) => {
    let left = Math.floor((W - kx * wideOf(line)) / 2)
    const top = Math.floor((H - ky * tallOf(lines)) / 2) + ky * (over + 6 * row)
    const fill = (x: number, y: number) => {
      for (let j = 0; j < ky; j++) for (let i = 0; i < kx; i++) lit.add((top + ky * y + j) * W + left + kx * x + i)
    }
    for (const char of line) {
      const wide = widthOf(char)
      rowsOfLetter(char).forEach((bits, y) => {
        for (let x = 0; x < wide; x++) if (char !== ' ' && (bits >> (wide - 1 - x)) & 1) fill(x, y)
      })
      if (char.normalize('NFD').length > 1) for (const i of [0, 1]) fill(i, i - 3)
      left += kx * (wide + 1)
    }
  })
  return (x: number, y: number) => lit.has(y * W + x)
}
