# Proposal

## Why

Para arrancar Fila 8 hoy hace falta Node 22 instalado en la máquina, y la máquina de desarrollo tiene Docker Desktop pero no siempre la versión de Node correcta (ya pasó con un Node 8 antiguo que tenía prioridad en el PATH). Con un entorno en Docker, cualquiera con Docker Desktop puede levantar el juego, pasar las pruebas y revisar la hoja de pelis sin instalar ni tocar su Node local.

## What Changes

- Se añade una imagen Docker basada en Node 22 que ejecuta el servidor local existente (`herramientas/servidor.js`).
- Se añade un `compose.yaml` para arrancar todo con un solo comando (`docker compose up`) y abrir el juego en `http://localhost:8080`.
- El código del proyecto se monta en el contenedor, de modo que los cambios en `js/`, `css/` o `datos/pelis.csv` se ven al recargar el navegador, sin reconstruir la imagen.
- Las pruebas (`npm test`) y la revisión de la hoja (`npm run revisar`) se pueden lanzar dentro del contenedor.
- Se añade un `.dockerignore` para no meter en la imagen `.git`, `openspec/` ni las carpetas de agentes.
- El README explica cómo arrancar con Docker, como alternativa a tener Node instalado.
- No cambia nada del juego: ni reglas, ni datos, ni interfaz. Arrancar con `npm start` sin Docker sigue funcionando igual.

## Capabilities

### New Capabilities
- `entorno-local`: cómo se arranca, se prueba y se revisa el proyecto en una máquina de desarrollo, con Docker como vía que no exige tener Node instalado.

### Modified Capabilities
<!-- Ninguna: el comportamiento del juego no cambia. -->

## Impact

- Archivos nuevos en la raíz: `Dockerfile`, `compose.yaml`, `.dockerignore`.
- `README.md`: nueva sección para arrancar con Docker.
- Sin cambios en `js/`, `css/`, `datos/`, `pruebas/` ni en `herramientas/servidor.js` (ya escucha en todas las interfaces y lee los archivos en cada petición, así que sirve tal cual dentro del contenedor).
- Dependencias: ninguna nueva de npm. Solo la imagen oficial `node:22-alpine`.
- Fuera de alcance: despliegue en producción, HTTPS, servidor de retos o validación de respuestas (siguen en la lista de pendientes del README).
