export function portion(food, amount) {
  const scale = (n) => Math.round(n * amount * 10) / 10
  return {
    ...food,
    kcal: Math.round(food.kcal * amount),
    protein: scale(food.protein),
    carbs: scale(food.carbs),
    fat: scale(food.fat),
  }
}

export function foodOnly({ name, kcal, protein, carbs, fat, serving, code, source }) {
  return { name, kcal, protein, carbs, fat, serving, code, source }
}

export function foodKey(food) {
  return food.code
    ? String(Number(food.code))
    : [food.name.toLowerCase(), food.serving, food.kcal, food.protein, food.carbs, food.fat].join('|')
}

export function unique(foods) {
  const seen = new Set()
  return foods.filter((food) => {
    const key = foodKey(food)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function searchText(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function matchFoods(foods, query) {
  const terms = searchText(query).split(' ')
  return foods.filter((food) => {
    const text = searchText(food.name + ' ' + (food.code || ''))
    return terms.every((word) => text.includes(word))
  })
}

// Pick a single serving that fits the remaining calories and closes as much
// of the protein gap as possible. Prefer less excess protein, then fewer kcal.
export function proteinPick(foods, goals, totals) {
  const gap = goals.protein - totals.protein
  if (gap <= 0) return null
  const score = (f) => [Math.max(0, gap - f.protein), Math.abs(gap - f.protein), f.kcal]
  return foods
    .filter((f) => f.protein >= 5 && f.kcal > 0 && f.kcal <= goals.kcal - totals.kcal)
    .sort((a, b) => {
      const x = score(a),
        y = score(b)
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
    })[0]
}

export function parseProduct(line) {
  const [name, code, serving, kcal, protein, carbs, fat] = line.split('\t')
  return { name, code, serving, kcal: +kcal, protein: +protein, carbs: +carbs, fat: +fat, source: 'USDA' }
}
