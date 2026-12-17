# FuelLog

**Live app:** https://ahadhashmani.github.io/fuellog-pro/

FuelLog plans your training week, lights up every muscle you work on an anatomical body map, and tracks the food that fuels it.

## Highlights

- **Muscle map.** Front and back body diagrams fill in as you plan and finish lifts. Colours follow competition weight plates: red chest, blue back, yellow legs, green arms, teal shoulders, chalk core.
- **Weekly planner.** 33 exercises with search and muscle filters. Set sets, reps and load, edit inline, move lifts between days, and undo deletes.
- **Weekly balance.** Working sets per muscle group compared with the 10–20 set range most lifters grow well on. Each exercise counts once per group, with half credit for groups it only assists.
- **Fuel.** One-tap quick add, a custom food form with validation, meals grouped by time of day, and editable calorie and macro targets.
- **Progress.** Ten weeks of training volume and a 12-week consistency heatmap.
- **Details.** Light and dark themes, spring-based motion that respects reduced-motion settings, keyboard shortcut (N to add an exercise), accessible labels and focus states, responsive from phone to desktop. Data stays in the browser with `localStorage`.

## Built with

React 19, React Router 7, Framer Motion, Vite and plain CSS with design tokens. No UI kit; the body map is hand-drawn SVG.

## Project structure

```
src/
  components/   BodyMap, ExercisePicker, ExerciseRow, MacroBars, Sheet, Stepper, Toast, AppShell
  pages/        Landing, Today, Plan, Fuel, Progress
  store/        reducer, derived numbers, provider (state is saved to localStorage)
  data/         exercise library, muscle groups, quick-add foods
```

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:5173/fuellog-pro/

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: install, lint, build, then publish `dist` to GitHub Pages.
