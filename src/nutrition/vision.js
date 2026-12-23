import { FilesetResolver, ImageClassifier } from '@mediapipe/tasks-vision'

const base = import.meta.env.BASE_URL
let models

async function initialize() {
  const classifiers = []
  // MediaPipe initializes its module on window. Create the tasks sequentially.
  try {
    const files = await FilesetResolver.forVisionTasks(base + 'vision')
    for (const name of ['basics', 'dishes']) {
      classifiers.push(
        await ImageClassifier.createFromOptions(files, {
          baseOptions: { modelAssetPath: base + 'models/' + name + '.tflite', delegate: 'CPU' },
          maxResults: 6,
          displayNamesLocale: 'en',
        }),
      )
    }
    return classifiers
  } catch (error) {
    classifiers.forEach((classifier) => classifier.close())
    models = undefined
    throw error
  }
}

export async function identify(image) {
  models ??= initialize()
  const [basic, dish] = await models
  const categories = (classifier) => classifier.classify(image).classifications[0].categories
  const objects = categories(basic)
  const foods = categories(dish)
  // ImageNet includes non-food objects. Only accept food labels, and abstain
  // on a strong non-food result rather than forcing a dish onto every photo.
  const isFood = ({ index }) => (index >= 924 && index <= 969 && index !== 958 && index !== 968) || index === 987
  const first = objects[0]
  if (!isFood(first) && first.index !== 923 && first.score > 0.65 && foods[0].score < 0.25) return []
  // A confident single ingredient (e.g. a banana) should not acquire
  // unrelated dessert suggestions from the prepared-dish classifier.
  const produce = first.index >= 936 && first.index <= 957
  const candidates = produce && first.score >= 0.45 ? [first] : [...objects.filter(isFood), ...foods]
  return candidates
    .filter((item) => item.score > 0.035)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.displayName || item.categoryName)
    .filter((name) => name && !name.startsWith('/') && name !== '__background__')
}
