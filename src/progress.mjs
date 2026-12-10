export const KEY = 'fourth-quest:v1'
export const TOTAL = 4
export function loadProgress(storage) {
  try {
    const x = JSON.parse(storage().getItem(KEY))
    if (x && Number.isInteger(x.done) && x.done >= 0 && x.done <= TOTAL) {
      return { started: x.started === true || x.done > 0, done: x.done }
    }
  } catch {}
  return { started: false, done: 0 }
}
export function saveProgress(storage, state) {
  try { storage().setItem(KEY, JSON.stringify(state)) } catch {}
}
export function canEnter(done, index) {
  return Number.isInteger(index) && index >= 0 && index < TOTAL && index <= done
}
export function completeLevel(state, index) {
  return canEnter(state.done, index) && index === state.done
    ? { started: true, done: state.done + 1 } : state
}
