// Adaptador: le da a la app (index.html) usuario, base de datos y descargas usando Firebase.
import {initializeApp} from 'firebase/app';
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, connectAuthEmulator, signInWithCredential} from 'firebase/auth';
import {initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, deleteDoc, onSnapshot, connectFirestoreEmulator} from 'firebase/firestore';

const $ = i => document.getElementById(i);
const say = t => { $('login-msg').textContent = t; };
let auth, db, uid = null, enter;
const signedIn = new Promise(r => { enter = r; });

const col = () => {
  const c = collection(db, 'users', uid, 'items');
  return {
    onSnapshot: (ok, bad) => onSnapshot(c, ok, bad),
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
  onAuthStateChanged(auth, u => {
    if (uid && u?.uid !== uid) return location.reload();
    if (!u) { $('login-go').hidden = false; say(''); return; }
    uid = u.uid; $('login').hidden = true; enter();
  });
  $('login-go').onclick = async () => {
    say('');
    try { await signInWithPopup(auth, new GoogleAuthProvider()); }
    catch (e) { if (!/cancelled-popup|popup-closed/.test(e.code)) say(MSG[e.code] || 'No se pudo ingresar. Probá de nuevo.'); }
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-signout]')) signOut(auth); });
});
if ('serviceWorker' in navigator && !EMU) navigator.serviceWorker.register('sw.js');
