// Muscle groups are colour-coded like competition weight plates.
export const FAMILIES = {
  chest: { label: 'Chest', color: 'var(--plate-red)' },
  back: { label: 'Back', color: 'var(--plate-blue)' },
  legs: { label: 'Legs', color: 'var(--plate-yellow)' },
  arms: { label: 'Arms', color: 'var(--plate-green)' },
  shoulders: { label: 'Shoulders', color: 'var(--plate-teal)' },
  core: { label: 'Core', color: 'var(--plate-chalk)' },
}

export const FAMILY_ORDER = ['chest', 'back', 'legs', 'arms', 'shoulders', 'core']

export const MUSCLES = {
  chest: { label: 'Chest', family: 'chest' },
  frontDelts: { label: 'Front delts', family: 'shoulders' },
  rearDelts: { label: 'Rear delts', family: 'shoulders' },
  biceps: { label: 'Biceps', family: 'arms' },
  triceps: { label: 'Triceps', family: 'arms' },
  forearms: { label: 'Forearms', family: 'arms' },
  abs: { label: 'Abs', family: 'core' },
  obliques: { label: 'Obliques', family: 'core' },
  traps: { label: 'Traps', family: 'back' },
  lats: { label: 'Lats', family: 'back' },
  lowerBack: { label: 'Lower back', family: 'back' },
  quads: { label: 'Quads', family: 'legs' },
  glutes: { label: 'Glutes', family: 'legs' },
  hamstrings: { label: 'Hamstrings', family: 'legs' },
  calves: { label: 'Calves', family: 'legs' },
}

// Weekly working-set range most coaches recommend per muscle family
export const WEEKLY_SET_TARGET = { min: 10, max: 20 }
