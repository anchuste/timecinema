# Proposal

## Why

Hoy, para añadir o corregir una peli hay que abrir `datos/pelis.csv` a mano, respetar 15 columnas separadas por punto y coma, guardar como "CSV UTF-8" y después lanzar `npm run revisar` para ver si algo está mal. Es fácil romper la hoja (comillas, codificación, una pista que lleva el año) y los errores se ven tarde. Un editor en el servidor local permite dar de alta, corregir y borrar pelis con un formulario que avisa de los fallos antes de guardar.

## What Changes

- Nueva página de edición en `http://localhost:8080/editor`, disponible solo con el servidor de desarrollo (`npm start` o `docker compose up`):
  - Lista de pelis con búsqueda por título, director o año.
  - Formulario para crear una peli nueva o editar una existente, con un campo por cada columna de la hoja. Las etiquetas de las pistas salen de `tipos` en `js/config.js`.
  - Borrado con confirmación.
  - Antes de guardar se aplican las mismas comprobaciones que `npm run revisar`. Si hay fallos, se muestran y no se guarda.
- Nuevos endpoints de escritura en el servidor de desarrollo que guardan los cambios en `datos/pelis.csv`. Mantienen el formato actual: punto y coma, UTF-8 sin BOM, saltos de línea LF y filas ordenadas por año.
- El servidor de desarrollo pasa a escuchar solo en la propia máquina (`127.0.0.1`), para que nadie de la red local pueda escribir en la hoja. En Docker el contenedor sigue escuchando dentro, pero el puerto se publica solo en `127.0.0.1` del anfitrión.
- Se arregla de paso el 404 de `http://localhost:8080/` con `npm start` en Windows, porque se reescribe esa misma parte del enrutado del servidor.
- No cambia nada del juego ni de cómo lee la hoja.

## Capabilities

### New Capabilities
- `editor-pelis`: alta, edición, borrado y validación de las pelis de la hoja desde una página del servidor de desarrollo.

### Modified Capabilities
<!-- Ninguna: no hay specs archivadas todavía. El cambio docker-local (entorno-local) no se toca a nivel de requisitos. -->

## Impact

- `herramientas/servidor.js`: rutas nuevas (`/editor` y la API de pelis), escucha en `127.0.0.1` salvo que se indique otra cosa, y el arreglo del 404 de la raíz.
- Archivos nuevos para la página del editor y para la lógica de guardado del servidor (ver design.md).
- `js/juego/pelis.js`: una función nueva para escribir el CSV, que se usa tanto en el navegador como en el servidor. `leerCsv`, `leerPelis` y `revisarPelis` no cambian.
- `compose.yaml`: el puerto se publica en `127.0.0.1` y el servidor escucha en todas las interfaces dentro del contenedor.
- `README.md`: cómo usar el editor.
- `pruebas/`: pruebas de la escritura del CSV y de la API.
- Sin dependencias nuevas.
- A tener en cuenta: añadir o borrar pelis cambia los retos diarios, incluido el de hoy, porque se calculan a partir de la hoja. Es un problema que ya está en los pendientes del README y queda fuera de este cambio. El editor lo avisará.
- Fuera de alcance: editor en la web publicada, usuarios o contraseñas, historial de cambios (para eso está git) y subir imágenes.
