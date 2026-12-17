import { useEffect, useRef } from 'react'
import { animate, useReducedMotion } from 'framer-motion'

// Number that rolls to its new value
function Count({ value, format = (n) => Math.round(n).toLocaleString() }) {
  const ref = useRef(null)
  const prev = useRef(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (reduce) {
      node.textContent = format(value)
      prev.current = value
      return
    }
    const controls = animate(prev.current, value, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (node.textContent = format(v)),
    })
    prev.current = value
    return () => controls.stop()
  }, [value, format, reduce])

  return <span ref={ref} className="num">{format(0)}</span>
}

export default Count
