// Configuración web de Firebase. No es secreta: el acceso lo controlan firestore.rules y el ingreso con Google.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCACoO9pORjdcsTgl8sHrW1sjiDzZdE7GY",
  authDomain: "mi-carrera-f3ad9.firebaseapp.com",
  projectId: "mi-carrera-f3ad9",
  storageBucket: "mi-carrera-f3ad9.firebasestorage.app",
  messagingSenderId: "443718490090",
  appId: "1:443718490090:web:6981a45904f8962b85c493"
};
// Cliente web de Google del mismo proyecto. Su URI de redireccionamiento autorizado tiene que incluir la dirección de esta web.
window.GOOGLE_CLIENT_ID = "443718490090-dqoqs24k9n1bh6drit60c00p5c6jijta.apps.googleusercontent.com";
