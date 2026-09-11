// Lightweight ref-counted lock so fullscreen modals (check-in, coping tools)
// can disable the Layout's swipe-to-change-tab gesture while they're open.
// Multiple modals can lock simultaneously; the gesture stays disabled until
// all of them unlock.
// Components (e.g. the floating "Get Help" button) can subscribe to reactively
// hide themselves while any modal is open.

let count = 0;
const listeners = new Set();
function notify() {
  listeners.forEach((fn) => fn(count > 0));
}

export function lockSwipe() {
  count += 1;
  notify();
  return function unlockSwipe() {
    count = Math.max(0, count - 1);
    notify();
  };
}

export function isSwipeLocked() {
  return count > 0;
}

// Subscribe to lock-state changes. Immediately fires with the current state.
// Returns an unsubscribe function.
export function subscribeSwipeLock(fn) {
  listeners.add(fn);
  fn(count > 0);
  return () => {
    listeners.delete(fn);
  };
}