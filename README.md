# Mi carrera en Sistemas

Web para seguir el avance en Ingeniería en Sistemas de Información (UTN FRBA, Plan 2023): materias, correlativas, finales, electivas, título intermedio, insignias, simulador y agenda.

Los datos de cada persona se guardan en Firebase y solo los puede leer su cuenta de Google. En este repositorio hay únicamente código.

## Estructura

- `index.html`: la app (plan de estudios, reglas y pantallas).
- `web/`: ingreso con Google, base de datos, uso sin conexión e íconos.
- `web/config.js`: configuración web de Firebase.
- `firestore.rules`: reglas de acceso, para publicar en Firestore.
- `docs/`: la web ya armada, que sirve GitHub Pages. No se edita a mano.

## Armar la web

```bash
npm ci
npm run build
```

## Fuentes del plan

[Correlativas Plan 2023](https://www.frba.utn.edu.ar/wp-content/uploads/2023/11/Correlativas-plan-2023.pdf), [Ordenanza 1877](https://www.frba.utn.edu.ar/wp-content/uploads/2023/09/1877.pdf) y [programas de electivas](https://frba.utn.edu.ar/sistemas/plan-de-estudios-2023/) de FRBA. No es un sitio oficial de la UTN.
