// Lightweight ref-counted lock so fullscreen modals (check-in, coping tools)
// can disable the Layout's swipe-to-change-tab gesture while they're open.
// Multiple modals can lock simultaneously; the gesture stays disabled until
// all of them unlock.

let count = 0;

export function lockSwipe() {
  count += 1;
  return function unlockSwipe() {
    count = Math.max(0, count - 1);
  };
}

export function isSwipeLocked() {
  return count > 0;
}