# Design

## Context

Ver proposal.md para la motivación. Los requisitos están en `specs/entorno-local/spec.md`.

Lo que condiciona el diseño:

- El proyecto no tiene dependencias de npm ni paso de compilación. `package.json` solo define tres scripts: `start`, `test` y `revisar`.
- `herramientas/servidor.js` llama a `listen(puerto)` sin indicar host, así que ya escucha en todas las interfaces. Toma el puerto de `PORT` (por defecto 8080) y lee cada archivo del disco en cada petición, sin caché.
- `servidor.js` usa `import.meta.dirname`, y las pruebas usan `node --test`. Hace falta Node 20.11 o posterior; el README pide Node 22.
- La máquina de desarrollo es Windows con Docker Desktop.

## Goals / Non-Goals

**Goals:**
- Que `docker compose up` sea lo único que haga falta saber para arrancar.
- No tocar el código del juego ni del servidor.

**Non-Goals:**
- Imagen de producción, proxy inverso, HTTPS o caché de estáticos.
- Recarga automática del navegador al guardar (basta con recargar a mano).
- Meter en Docker la CLI de OpenSpec u otras herramientas de desarrollo.

## Decisions

### Imagen `node:22-alpine`
Es la imagen oficial de la misma versión mayor que pide el README, y es pequeña (unos 50 MB). No se fija un parche concreto para recibir correcciones de seguridad al reconstruir.
- Alternativa descartada: `node:22` (Debian). Pesa más de 1 GB y no aporta nada, porque no hay módulos nativos.

### El código se copia en la imagen y además se monta con un volumen en compose
El `Dockerfile` copia el proyecto (`COPY . .`), así que la imagen funciona por sí sola, por ejemplo con `docker run`. `compose.yaml` monta la carpeta del proyecto encima (`.:/app`) para que las ediciones se vean al momento. Como el servidor lee del disco en cada petición, no hace falta vigilar cambios ni reiniciar.
- Alternativa descartada: solo copiar. Obligaría a reconstruir la imagen con cada cambio y no cumple el requisito "Cambios visibles sin reconstruir".
- Alternativa descartada: solo montar, sin `COPY`. La imagen no serviría sin compose.
- No hay `npm install`: no hay dependencias. Si algún día las hay, se añade `npm ci` y un volumen anónimo para `node_modules`.

### Un único servicio `fila8`, y las pruebas con `docker compose run`
`docker compose up` arranca el servidor. Las pruebas y la revisión reutilizan el mismo servicio:
`docker compose run --rm fila8 npm test` y `docker compose run --rm fila8 npm run revisar`.
`run` devuelve el código de salida del comando, que es lo que piden los escenarios de la spec.
- Alternativa descartada: servicios separados con `profiles`. Añade configuración para ahorrarse solo escribir `npm test`.

### Puerto por variable `PUERTO`, con 8080 por defecto
En compose: `ports: "${PUERTO:-8080}:8080"`. Dentro del contenedor el servidor siempre escucha en el 8080, y solo cambia el puerto publicado en la máquina. Se puede indicar con `PUERTO=3000 docker compose up` (en PowerShell, `$env:PUERTO=3000`) o con un archivo `.env` junto a `compose.yaml`, que Docker Compose lee solo.

### `init: true` y el usuario `node`
Node, cuando es el proceso 1 del contenedor, no atiende a `SIGTERM`, y `docker compose down` o Ctrl+C tardarían 10 segundos. `init: true` mete un init mínimo que reenvía las señales. El proceso corre con el usuario `node` de la imagen, no como root.

### `.dockerignore`
Excluye `.git`, `openspec`, `.claude`, `.agents`, `node_modules` y los archivos `.env`. Así la imagen solo lleva lo que sirve el juego, y los cambios en la planificación no invalidan la caché de capas.

## Risks / Trade-offs

- [El volumen montado en Windows es más lento que el disco nativo] → Para unos 30 archivos pequeños no se nota. Si se notara, mover el proyecto a WSL2.
- [El servidor sirve cualquier archivo de la carpeta montada, incluido `.git`] → Es un servidor de desarrollo que solo se publica en la máquina local. No se cambia en este cambio; se tendría en cuenta en un despliegue real, que queda fuera de alcance.
- [Docker Desktop apagado: `docker compose up` falla con un error de conexión poco claro] → El README lo avisa.
- [El 8080 ocupado] → La variable `PUERTO` (ver arriba).

## Migration Plan

No hay migración: son archivos nuevos. Para deshacerlo basta con borrar `Dockerfile`, `compose.yaml` y `.dockerignore`, y la sección del README.
