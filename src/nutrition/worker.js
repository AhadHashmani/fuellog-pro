export function lookupWorker() {
  return new Worker(new URL('./catalog.worker.js', import.meta.url), { type: 'module' })
}

