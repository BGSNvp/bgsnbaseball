// Shared Firestore access for the baseball overlay and controller.
// Everything lives in one document: baseball/live, or softball/live when the page URL has ?softball
// (softball.html and softball-overlay.html forward there), so both games can run at once.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export const configured = !!firebaseConfig.projectId && !String(firebaseConfig.apiKey).startsWith('PASTE');
export const app = configured ? initializeApp(firebaseConfig) : null;
export const db = app ? getFirestore(app) : null;
export const sport = new URLSearchParams(location.search).has('softball') ? 'softball' : 'baseball';
const ref = db ? doc(db, sport, 'live') : null;

export function subscribe(onData, onError) {
  if (!ref) { if (onError) onError(new Error('Firebase not set up')); return () => {}; }
  return onSnapshot(ref, s => onData(s.exists() ? s.data() : {}), e => onError && onError(e));
}

// One-time read of another sport's game, e.g. to copy baseball's look into softball
export function readGame(name) {
  if (!db) return Promise.reject(new Error('Firebase not set up'));
  return getDoc(doc(db, name, 'live')).then(s => s.exists() ? s.data() : {});
}

export function save(partial) {
  if (!ref) return Promise.reject(new Error('Firebase not set up'));
  return setDoc(ref, partial, { merge: true });
}
