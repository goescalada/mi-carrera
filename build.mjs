// Arma la web en docs/ a partir de index.html. Con EMU=1 la arma en .test/ para el emulador.
import {build} from 'esbuild';
import fs from 'node:fs';
const emu = !!process.env.EMU, out = emu ? '.test' : 'docs';
fs.mkdirSync(out, {recursive: true});
await build({entryPoints: ['web/fb.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: out + '/fb.js', define: {EMU: String(emu)}});
let s = fs.readFileSync('index.html', 'utf8');
const r = (a, b) => { if (s.split(a).length !== 2) throw Error('No encontré una sola vez: ' + a); s = s.replace(a, () => b); };
s = s.replace(/<meta name="claude:search"[^>]*>\n/, '');
r('</head>', `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="theme-color" content="#081226">
<style>#login{position:fixed;inset:0;z-index:20;background:var(--band);display:grid;place-content:center;justify-items:center;gap:18px;padding:24px;text-align:center}#login[hidden],#login-go[hidden]{display:none}#login img{border-radius:22px}#login p{max-width:34ch}</style>
<script src="config.js"></script><script src="fb.js"></script></head>`);
r('<header>', `<div id="login"><img src="icon-192.png" width="96" height="96" alt=""><h2>Mi carrera en Sistemas</h2><p>Ingresá para ver tus materias en cualquier dispositivo.</p><button id="login-go" class="main" hidden>Ingresar con Google</button><p id="login-msg" role="status">Cargando…</p></div>
<header>`);
r('<h2>Ejemplo</h2>', '<h2>Cuenta</h2><p class="soft">Tus datos solo los ves vos, con tu cuenta de Google. En todos tus dispositivos tiene que ser la misma: <b id="who"></b></p><div><button data-signout>Cerrar sesión</button></div>\n <h2>Ejemplo</h2>');
fs.writeFileSync(out + '/index.html', s);
for (const f of ['config.js', 'sw.js', 'manifest.webmanifest']) fs.copyFileSync('web/' + f, out + '/' + f);
for (const n of [192, 512]) if (fs.existsSync(`web/icon-${n}.png`)) fs.copyFileSync(`web/icon-${n}.png`, `${out}/icon-${n}.png`);
if (emu) fs.writeFileSync(out + '/config.js', "window.FIREBASE_CONFIG={apiKey:'demo',projectId:'demo-carrera',authDomain:'localhost'};window.GOOGLE_CLIENT_ID='demo';");
else fs.writeFileSync(out + '/.nojekyll', '');
