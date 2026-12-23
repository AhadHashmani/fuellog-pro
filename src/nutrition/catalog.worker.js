import { parseProduct, searchText } from './foods.js'

const cache = new Map()
const count = 32
async function download(index) {
  const response = await fetch(import.meta.env.BASE_URL + 'catalog/usda-' + index + '.gz')
  if (!response.ok) throw Error('Catalog unavailable')
  const bytes = await response.arrayBuffer()
  // Some static servers already apply Content-Encoding to .gz files.
  const data = new Uint8Array(bytes)
  const text =
    data[0] === 31 && data[1] === 139
      ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
      : new TextDecoder().decode(bytes)
  return text.trimEnd().split('\n')
}

function shard(index) {
  if (!cache.has(index))
    cache.set(
      index,
      download(index).catch((error) => {
        cache.delete(index)
        throw error
      }),
    )
  return cache.get(index)
}

let latest
self.onmessage = async ({ data: { id, query, limit } }) => {
  latest = id
  try {
    if (/^\d{8,14}$/.test(query)) {
      const lines = await shard(Number(query) % count)
      const line = lines.find((row) => Number(row.split('\t', 2)[1]) === Number(query))
      self.postMessage({ id, foods: line ? [parseProduct(line)] : [], more: false })
      return
    }
    const terms = searchText(query)
      .split(' ')
      .map((word) => (word.length > 3 ? word.replace(/s$/, '') : word))
    const order = query ? (a, b) => a.rank - b.rank : (a, b) => a.line.localeCompare(b.line)
    const results = []
    let total = 0
    for (let i = 0; i < count; i += 4) {
      const chunks = await Promise.all([0, 1, 2, 3].map((n) => shard(i + n)))
      if (id !== latest) return
      for (const lines of chunks) {
        for (const line of lines) {
          const name = line.slice(0, line.indexOf('\t'))
          const text = searchText(name)
          if (!terms.every((term) => text.includes(term))) continue
          total++
          results.push({ line, rank: text.length + (text.startsWith(terms[0]) ? 0 : 1000) })
        }
      }
      results.sort(order)
      results.splice(limit)
    }
    self.postMessage({ id, foods: results.map(({ line }) => parseProduct(line)), more: total > limit })
  } catch {
    self.postMessage({ id, error: true })
  }
}
