// Return the first item of each page. A heading stays with the next item
// whenever the pair can fit on a fresh page.
export function pageStarts(
  items: { height: number; heading: boolean }[],
  available: number,
  gap: number,
  pager: number
) {
  const starts = [0]
  const total = items.reduce((sum, item) => sum + item.height + gap, -gap)
  if (total <= available) return starts
  const limit = available - pager
  let used = 0
  for (const [i, item] of items.entries()) {
    const next = items[i + 1]
    const pair =
      item.heading && next ? item.height + gap + next.height : item.height
    const needed = pair <= limit ? pair : item.height
    if (used > 0 && used + needed > limit) {
      starts.push(i)
      used = 0
    }
    used += item.height + gap
  }
  return starts
}

// Give long free-text entries break points without losing spaces or splitting
// a surrogate pair. Short entries stay in one block.
export function textParts(value: string) {
  const chars = Array.from(value)
  const parts: string[] = []
  for (let start = 0; start < chars.length;) {
    let end = Math.min(start + 90, chars.length)
    if (end < chars.length) {
      const boundary = chars.lastIndexOf(" ", end - 1)
      if (boundary > start + 50) end = boundary + 1
    }
    parts.push(chars.slice(start, end).join(""))
    start = end
  }
  return parts.length ? parts : [""]
}
