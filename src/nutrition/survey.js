import { portion, searchText, unique } from './foods.js'

// The classifiers provide labels, never nutrients. Map common label variants
// to explicit FDC foods. Show the actual reference food and portion for review.
const references = [
  [/pizza/, 2344100, 'Cheese pizza', 119, '1 slice'],
  [/espresso/, 2345938],
  [/french loaf/, 2343087, 'French bread', 64, '1 piece'],
  [/chicken sandwich/, 2342445],
  [/macaroni and cheese|mac and cheese/, 2344296],
  [/steak$|ribeye/, 2341229, 'Beef steak', 170, '1 steak'],
  [/roast beef$/, 2341252],
  [/tuna fish sandwich/, 2342479],
  [/mashed potato/, 2344986],
  [/chicken wings?|buffalo wings?/, 2341476],
  [/chicken rice|chicken and rice/, 2344438],
  [/chicken breast|tandoori chicken|roast chicken|rotisserie chicken/, 2341369],
  [/salmon$/, 2341701],
  [/carbonara|fettuccine alfredo/, 2344340],
  [/apple pie/, 2343477, 'Apple pie', 125, '1 slice'],
  [/lasagne|lasagna/, 2344234],
  [/boiled egg|deviled egg/, 2342629],
  [/granny smith/, 2344711],
  [/strawberry$/, 2344777, 'Strawberries', 144, '1 cup'],
  [/hot ?dog/, 2342505],
  [/cheeseburger/, 2342333],
  [/hamburger/, 2342365],
  [/bagel/, 2343164, 'Plain bagel', 100, '1 bagel'],
  [/burrito/, 2344018, 'Burrito', 220, '1 burrito'],
  [/french fries/, 2344955, 'French fries', 110, '1 order'],
  [/pretzel/, 2343750, 'Soft pretzel', 90, '1 pretzel'],
  [/fried rice/, 2344437],
  [/white rice/, 2343892],
  [/sushi/, 2344444],
  [/grilled chicken/, 2341374],
  [/fried chicken|hot chicken/, 2341379],
  [/chicken nugget/, 2341498],
  [/butter chicken|chicken curry/, 2341861],
  [/omelet|scrambled egg/, 2342676],
  [/fried egg/, 2342630],
  [/pancake/, 2343787, 'Plain pancake', 77, '1 pancake'],
  [/waffle/, 2343808, 'Plain waffle', 75, '1 waffle'],
  [/spaghetti/, 2344316, 'Pasta with tomato sauce'],
  [/ramen|noodle soup/, 2344649],
  [/garden salad|greek salad|caesar salad/, 2345342, 'Garden salad without dressing'],
  [/^taco$/, 2343999, 'Beef and cheese taco', 85, '1 taco'],
  [/chocolate chip cookie/, 2343389, 'Chocolate chip cookie', 30, '1 cookie'],
  [/doughnut/, 2343545],
  [/cheesecake/, 2343341],
  [/^ice cream$/, 2341033],
]

export function parseSurvey(text) {
  return text
    .trim()
    .split('\n')
    .map((line) => {
      const [key, name, label, grams, kcal, protein, carbs, fat] = line.split('\t')
      return {
        id: +key,
        name,
        label: label.replace(', NFS', ''),
        grams: +grams,
        text: searchText(name),
        kcal: +kcal,
        protein: +protein,
        carbs: +carbs,
        fat: +fat,
      }
    })
}

let catalog
export function loadSurvey() {
  catalog ??= fetch(import.meta.env.BASE_URL + 'catalog/survey.tsv')
    .then(async (response) => {
      if (!response.ok) throw Error('Missing survey')
      return parseSurvey(await response.text())
    })
    .catch((error) => {
      catalog = undefined
      throw error
    })
  return catalog
}

function servingFor(row, name = row.name, grams = row.grams, label = row.label) {
  const { kcal, protein, carbs, fat } = portion(row, grams / 100)
  const serving = label === '100 g' ? label : label + ' · ' + grams + ' g'
  return { name, serving, kcal, protein, carbs, fat, source: 'USDA' }
}

export function searchSurvey(rows, query, limit = 30) {
  const term = searchText(query)
  if (!term) return []
  const words = term.split(' ')
  const rank = (r) => (r.text.startsWith(term) ? 0 : 1000) + r.text.length
  return rows
    .filter((r) => words.every((word) => r.text.includes(word)))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, limit)
    .map((row) => servingFor(row))
}

export function suggestions(rows, labels) {
  return unique(
    labels.flatMap((label) => {
      const term = searchText(label)
      const match = references.find(([pattern]) => pattern.test(term))
      if (match) {
        const [, id, ...portionInfo] = match
        const row = rows.find((r) => r.id === id)
        if (row) return [servingFor(row, ...portionInfo)]
      }
      const candidates = rows.filter(
        ({ text }) => text === term || text.startsWith(term + ' ') || text.startsWith(term + 's '),
      )
      candidates.sort((a, b) => a.text.length - b.text.length)
      return candidates.length ? [servingFor(candidates[0])] : []
    }),
  ).slice(0, 3)
}
