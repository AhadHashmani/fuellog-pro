# FuelLog

**Live app:** https://ahadhashmani.github.io/fuellog-pro/

FuelLog plans your training week, lights up every muscle you work on an anatomical body map, and tracks the food that fuels it.

## Highlights

- **Muscle map.** Front and back body diagrams fill in as you plan and finish lifts. Colours follow competition weight plates: red chest, blue back, yellow legs, green arms, teal shoulders, chalk core.
- **Weekly planner.** 33 exercises with search and muscle filters. Set sets, reps and load, edit inline, move lifts between days, and undo deletes.
- **Weekly balance.** Working sets per muscle group compared with the 10–20 set range most lifters grow well on. Each exercise counts once per group, with half credit for groups it only assists.
- **Fuel.** Scan meals on-device, search 390,324 packaged products, scan UPC and EAN barcodes, and save individual foods or whole meals. Review portions and edit past entries. The seven-day protein chart and protein picks use your targets.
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
  nutrition/    meal and barcode scans, serving review and catalog worker
public/
  catalog/      USDA survey and compressed product files
  models/       image classifiers, license and attribution
```

## Run it locally

```bash
npm ci
npm test
npm run dev
```

Open http://localhost:5173/fuellog-pro/

## Photo and barcode logging

Open [Fuel](https://ahadhashmani.github.io/fuellog-pro/app/fuel/) and choose **Scan meal**. Frame one dish or ingredient. Choose a reference food, confirm the portion, and check the nutrition before logging. For a mixed plate, log the components separately and save the meal for later. Photos are processed in the browser. The models and runtime download on first use (about 37 MB before compression). No camera images are stored in the diary or uploaded. On phones, the camera button uses the browser’s capture option. Desktop browsers can open a file chooser.

MediaPipe runs Google AIY Food v1 and EfficientNet Lite0 to suggest visual labels. These models cannot measure portions, infer ingredients, or determine nutrition. FuelLog uses reference servings and USDA survey values for estimates. When a match is missing, search or enter the label manually. Model sources and Apache 2.0 terms are in [public/models](public/models/NOTICE.txt).

**Barcode** accepts an upright photo of a UPC-A, EAN-8 or EAN-13 symbol, or typed digits. A saved barcode takes precedence over the catalog. Check the package since products, recipes and serving sizes can change. Data belongs to the current browser profile and is not synced.

## Refreshing the catalog

The checked-in files come from USDA FoodData Central. Download the [April 2025 branded release](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_branded_food_csv_2025-04-24.zip) and [October 2022 survey release](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2022-10-28.zip). Run the following with Python 3.

```sh
python3 scripts/build_catalog.py branded.zip survey.zip
npm test
```

The script selects products with barcodes, serving sizes and complete macro data. It converts per-100-unit values to labeled servings and keeps one record per normalized barcode. The 32 gzip files contain tab-separated name, barcode, serving, kcal, protein, carbohydrate and fat. A barcode lookup downloads one file. Text searches use a worker to search the whole catalog. The survey includes 5,624 general foods with FDC IDs, portion descriptions, weights and per-100-gram nutrients. Recheck the serving overrides, reference IDs, shelf and displayed counts when changing releases.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: install, lint, test, build, then publish `dist` to GitHub Pages.
