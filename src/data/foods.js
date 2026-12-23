// Quick-add foods (one typical serving each)
export const FOODS = [
  { name: 'Greek yogurt, 200 g', kcal: 146, protein: 20, carbs: 8, fat: 4 },
  { name: 'Oats with banana', kcal: 390, protein: 11, carbs: 72, fat: 7 },
  { name: 'Chicken breast, 150 g', kcal: 248, protein: 46, carbs: 0, fat: 5 },
  { name: 'Rice, 1 cup cooked', kcal: 205, protein: 4, carbs: 45, fat: 0 },
  { name: 'Salmon fillet, 150 g', kcal: 312, protein: 31, carbs: 0, fat: 20 },
  { name: 'Three eggs', kcal: 216, protein: 19, carbs: 1, fat: 15 },
  { name: 'Whey shake', kcal: 120, protein: 24, carbs: 3, fat: 1 },
  { name: 'Peanut butter toast', kcal: 290, protein: 11, carbs: 28, fat: 15 },
  { name: 'Burrito bowl', kcal: 640, protein: 38, carbs: 70, fat: 22 },
  { name: 'Apple', kcal: 95, protein: 0, carbs: 25, fat: 0 },
]

export const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks']

// A small instant shelf while the full FoodData Central catalog loads on demand.
export const PACKAGED = [
  ['Doritos · Nacho Cheese', '028400174657', '28 g', 150, 2, 18, 8],
  ['Fairlife · Strawberry Nutrition Shake', '811620023009', '340 ml', 150, 30, 3, 2.5],
  ['Clif Bar · Chocolate Chip', '722252512161', '68 g', 250, 10, 43, 6],
  ['Chobani · Strawberry Greek Yogurt', '818290011329', '150 g', 120, 12, 18, 0],
  ['Cheetos · Puffs', '028400025409', '28 g', 160, 2, 16, 10],
  ['Cheez-It · White Cheddar', '024100116225', '30 g', 150, 3, 18, 7],
  ["Lay's · Classic Potato Chips", '028400097802', '28 g', 160, 2, 15, 10],
  ['Oreo · Chocolate Sandwich Cookies', '044000029517', '34 g', 160, 1, 25, 7],
  ['Quest · Cookies & Cream Protein Bar', '888849009312', '60 g', 190, 21, 21, 8],
  ['Cheerios · Caramel', '016000443297', '27 g', 100, 2, 22, 1.5],
  ['Doritos · Cool Ranch', '028400300513', '28 g', 150, 2, 18, 8],
  ['Clif Bar · Chocolate Brownie', '722252313249', '68 g', 250, 10, 43, 6],
  ['Chobani · Peach Greek Yogurt', '818290013569', '170 g', 139, 13, 21, 0],
].map(([name, code, serving, kcal, protein, carbs, fat]) => ({ name, code, serving, kcal, protein, carbs, fat, source: 'USDA' }))
