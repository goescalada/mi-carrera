// Adaptador: le da a la app (index.html) usuario, base de datos y descargas usando Firebase.
import {initializeApp} from 'firebase/app';
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, connectAuthEmulator, signInWithCredential} from 'firebase/auth';
import {initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, deleteDoc, onSnapshot, connectFirestoreEmulator, enableNetwork, disableNetwork} from 'firebase/firestore';

const $ = i => document.getElementById(i);
const say = t => { $('login-msg').textContent = t; };
let auth, db, uid = null, enter;

// En el celular se va a Google y se vuelve en la misma página: la ventana de Firebase pasa por
// otro dominio y los navegadores móviles (y la app instalada) le bloquean el almacenamiento.
const KEY = 'google-login';
const mobile = matchMedia('(pointer: coarse)').matches || matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
const rand = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
function goGoogle() {
  const state = rand(), nonce = rand();
  localStorage.setItem(KEY, JSON.stringify({state, nonce}));
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: window.GOOGLE_CLIENT_ID, redirect_uri: location.origin + location.pathname.replace(/index\.html$/, ''),
    response_type: 'id_token', scope: 'openid email profile', state, nonce, prompt: 'select_account'}));
}
// Lee la respuesta de Google y la saca de la dirección antes de que arranque la app
function readReturn() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (!h.has('state') || !(h.has('id_token') || h.has('error'))) return null;
  history.replaceState(null, '', location.pathname);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); localStorage.removeItem(KEY); } catch {}
  if (h.has('error')) return {error: h.get('error') === 'access_denied' ? 'Cancelaste el ingreso.' : 'Google no pudo completar el ingreso.'};
  try {
    const t = h.get('id_token'), claims = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (saved && saved.state === h.get('state') && saved.nonce === claims.nonce) return {token: t};
  } catch {}
  return {error: 'El ingreso venció o se abrió en otro navegador. Probá de nuevo.'};
}
const back = readReturn();
const signedIn = new Promise(r => { enter = r; });

const col = () => {
  const c = collection(db, 'users', uid, 'items');
  return {
    // Avisa también cuando se pierde o vuelve la conexión, y reintenta si la escucha se corta
    onSnapshot: (ok, bad) => {
      const listen = () => onSnapshot(c, {includeMetadataChanges: true}, ok, e => { bad(e); setTimeout(listen, 5000); });
      listen();
    },
    doc: id => ({set: v => setDoc(doc(c, id), v), delete: () => deleteDoc(doc(c, id))}),
  };
};
const downloads = {save: async ({filename, data}) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
  a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}};
window.claude = {use: async n => {
  if (n === 'downloads') return downloads;
  await signedIn;
  return n === 'user' ? {id: async () => uid} : n === 'db' ? {collection: col} : null;
}};

// Al volver a la app (el celular la congela en segundo plano) rehace la conexión para traer lo nuevo enseguida
let hiddenAt = 0;
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (!uid || !hiddenAt || Date.now() - hiddenAt < 5000) return;
  hiddenAt = 0;
  try { await disableNetwork(db); } finally { await enableNetwork(db); }
});
new MutationObserver(() => { const w = $('who'); if (w && !w.textContent && auth?.currentUser) w.textContent = auth.currentUser.email; }).observe(document.documentElement, {childList: true, subtree: true});

const MSG = {'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permitila y probá de nuevo.', 'auth/network-request-failed': 'No hay conexión. Probá de nuevo cuando vuelva.', 'auth/unauthorized-domain': 'Falta autorizar esta dirección en Firebase (Authentication, Configuración, Dominios autorizados).'};
document.addEventListener('DOMContentLoaded', () => {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg) { say('Falta la configuración de Firebase.'); return; }
  const app = initializeApp(cfg);
  auth = getAuth(app);
  auth.languageCode = 'es';
  db = initializeFirestore(app, {localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})});
  if (EMU) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true});
    connectFirestoreEmulator(db, '127.0.0.1', 8085);
    window.testLogin = sub => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({sub, email: sub + '@example.com', email_verified: true})));
  }
  let entering = !!back?.token;
  if (entering) signInWithCredential(auth, GoogleAuthProvider.credential(back.token)).catch(() => {
    entering = false; $('login-go').hidden = false; say('No se pudo ingresar. Probá de nuevo.');
  });
  onAuthStateChanged(auth, u => {
    if (uid && u?.uid !== uid) return location.reload();
    if (!u) { if (entering) return; $('login-go').hidden = false; say(back?.error || ''); return; }
    uid = u.uid; $('login').hidden = true; enter();
  });
  $('login-go').onclick = async () => {
    say('');
    if (mobile) return goGoogle();
    try { await signInWithPopup(auth, new GoogleAuthProvider()); }
    catch (e) { if (!/cancelled-popup|popup-closed/.test(e.code)) say(MSG[e.code] || 'No se pudo ingresar. Probá de nuevo.'); }
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-signout]')) signOut(auth); });
});
if ('serviceWorker' in navigator && !EMU) navigator.serviceWorker.register('sw.js');
