// Which notices this device has already shown as the top one. Kept here only: nothing is saved on the server.
const KEY = "salah40-notices-seen";
const MAX_KEPT = 50;

export function readSeen() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
}

export function markSeen(ids) {
  try {
    const kept = [...new Set([...readSeen(), ...ids])].slice(-MAX_KEPT);
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // Private browsing: it will show as new again next visit.
  }
}
