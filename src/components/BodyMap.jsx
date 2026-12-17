import { useState } from 'react'
import { motion } from 'framer-motion'
import { FAMILIES, MUSCLES } from '../data/muscles'
import './BodyMap.css'

// Left half of the figure; the right half is the same path mirrored
const SILHOUETTE =
  'M100 56 L92 56 C92 64 90 68 88 70 C76 72 62 76 54 86 C48 94 46 104 46 112 C44 128 42 142 42 152 C40 170 38 188 36 206 C34 214 38 220 44 220 C48 220 50 214 50 208 C52 190 56 172 58 158 C60 146 62 132 64 122 C66 120 68 120 70 124 C72 146 74 172 74 192 C72 200 70 206 68 214 C66 240 64 272 66 302 C66 312 66 318 66 324 C64 344 66 370 70 394 C66 402 64 410 72 412 L84 412 C86 404 84 398 84 392 C86 370 88 346 86 324 C88 316 88 310 88 302 C92 276 94 248 96 228 C98 222 99 220 100 220 Z'

const DELT = 'M72 76 C62 78 54 84 50 96 C48 104 50 112 54 114 C58 104 64 94 74 88 C78 84 78 78 72 76 Z'
const UPPER_ARM = 'M52 116 C48 126 46 138 46 150 C48 156 54 156 56 150 C58 140 60 128 62 120 C60 114 56 112 52 116 Z'
const FOREARM = 'M46 158 C42 172 40 188 40 202 C42 208 48 208 50 202 C52 188 56 174 58 160 C56 154 50 154 46 158 Z'

// [muscle, path, mirrored?]
const FRONT = [
  ['frontDelts', DELT, true],
  ['chest', 'M99 86 C90 82 80 84 74 90 C68 98 68 110 72 118 C80 124 92 124 99 118 Z', true],
  ['biceps', UPPER_ARM, true],
  ['forearms', FOREARM, true],
  ['obliques', 'M76 128 C74 146 74 168 76 188 C80 194 86 196 89 194 C88 172 88 148 88 128 C84 126 80 126 76 128 Z', true],
  ['abs', 'M90 126 L110 126 C111 150 111 176 108 196 C104 202 96 202 92 196 C89 176 89 150 90 126 Z', false],
  ['quads', 'M72 216 C68 240 66 268 68 294 C72 304 82 304 86 296 C90 272 94 246 96 224 C90 216 80 212 72 216 Z', true],
  ['calves', 'M70 324 C68 344 68 366 72 386 C76 390 80 388 82 384 C84 364 84 344 84 326 C80 320 74 320 70 324 Z', true],
]

const BACK = [
  ['traps', 'M100 60 C94 64 90 70 84 74 C78 78 74 82 76 86 C84 88 92 96 100 112 Z', true],
  ['rearDelts', DELT, true],
  ['lats', 'M74 104 C70 124 72 150 80 172 C86 176 94 172 98 160 L98 116 C90 110 82 106 74 104 Z', true],
  ['triceps', UPPER_ARM, true],
  ['forearms', FOREARM, true],
  ['lowerBack', 'M88 168 C94 172 106 172 112 168 L112 200 C106 204 94 204 88 200 Z', false],
  ['glutes', 'M100 208 C88 204 76 208 72 222 C70 236 80 246 94 246 C98 244 100 240 100 236 Z', true],
  ['hamstrings', 'M72 250 C68 268 68 288 70 302 C76 308 86 306 88 300 C92 282 94 266 96 252 C88 246 78 246 72 250 Z', true],
  ['calves', 'M68 322 C64 338 66 356 72 368 C78 372 84 368 84 358 C86 344 86 332 84 322 C80 316 72 316 68 322 Z', true],
]

const MIRROR = 'translate(200 0) scale(-1 1)'

// 12+ weekly sets reads as fully trained
function intensity(sets) {
  if (!sets) return 0
  return Math.min(1, 0.25 + (sets / 12) * 0.75)
}

function Figure({ parts, label, sets, active, onHover, delayBase }) {
  return (
    <svg className="bodymap-figure" viewBox="0 0 200 420" role="img" aria-label={label}>
      <g className="bodymap-silhouette">
        <ellipse cx="100" cy="32" rx="18" ry="22" />
        <path d={SILHOUETTE} />
        <path d={SILHOUETTE} transform={MIRROR} />
      </g>
      {parts.map(([muscle, d, mirrored], i) => {
        const fam = FAMILIES[MUSCLES[muscle].family]
        const level = intensity(sets[muscle])
        const shapes = mirrored ? [d, d] : [d]
        return (
          <g
            key={muscle + i}
            className={'bodymap-muscle' + (active === muscle ? ' is-active' : '')}
            onMouseEnter={() => onHover(muscle)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(muscle)}
            onBlur={() => onHover(null)}
            tabIndex={0}
            aria-label={`${MUSCLES[muscle].label}: ${Math.round(sets[muscle] || 0)} sets`}
          >
            {shapes.map((path, k) => (
              <g key={k} transform={k === 1 ? MIRROR : undefined}>
                <path d={path} className="bodymap-base" />
                <motion.path
                  d={path}
                  fill={fam.color}
                  initial={{ fillOpacity: 0 }}
                  animate={{ fillOpacity: level }}
                  transition={{ duration: 0.6, delay: delayBase + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="bodymap-fill"
                />
              </g>
            ))}
          </g>
        )
      })}
    </svg>
  )
}

// sets: { muscleId: number }. Shows front and back views with hover read-out.
function BodyMap({ sets, compact = false, delay = 0 }) {
  const [active, setActive] = useState(null)
  const readout = active
    ? `${MUSCLES[active].label}: ${Math.round(sets[active] || 0)} sets this week`
    : 'Hover or tab to a muscle to see its sets'

  return (
    <div className={'bodymap' + (compact ? ' bodymap--compact' : '')}>
      <div className="bodymap-figures">
        <figure>
          <Figure parts={FRONT} label="Front of body" sets={sets} active={active} onHover={setActive} delayBase={delay} />
          <figcaption>Front</figcaption>
        </figure>
        <figure>
          <Figure parts={BACK} label="Back of body" sets={sets} active={active} onHover={setActive} delayBase={delay + 0.2} />
          <figcaption>Back</figcaption>
        </figure>
      </div>
      <p className="bodymap-readout" aria-live="polite">{readout}</p>
    </div>
  )
}

export default BodyMap
