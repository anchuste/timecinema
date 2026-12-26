# Tasks

## 1. Escribir el CSV

- [x] 1.1 Extraer `aPeli(registro, tipos)` de `leerPelis` en `js/juego/pelis.js` y hacer que `leerPelis` la use; verificar que `npm test` sigue pasando sin cambios en las pruebas existentes
- [x] 1.2 Añadir `escribirCsv(filas, sep = ';')` en `js/juego/pelis.js` (comillas solo si hace falta, LF al final de cada fila) con pruebas en `pruebas/hoja.test.js`: leer y escribir `datos/pelis.csv` da el archivo idéntico byte a byte, y un texto con `;`, `"` y salto de línea sobrevive a escribir y leer

## 2. Lógica de la hoja en el servidor

- [x] 2.1 Crear `herramientas/hoja.js` con `cargar()` (versión SHA-1, cabecera y filas) y el guardado atómico (temporal + renombrado); verificar con una prueba sobre una copia temporal del CSV
- [x] 2.2 Añadir `crear`, `cambiar` y `borrar` con la colocación por año, la validación (`revisarPelis` de la peli más id único) y los errores `conflicto`, `invalida` y `no-existe`; probar sobre la copia temporal: alta en su sitio tras las del mismo año, edición de una celda que solo cambia esa línea, cambio de año que mueve la fila, borrado, id repetido, pista con año, pistas insuficientes de un nivel, versión antigua (conflicto, sin escribir) e id inexistente
- [x] 2.3 Verificar que tras cada operación correcta de las pruebas `revisarPelis` no da fallos sobre la hoja resultante y que tras cada operación rechazada la copia no ha cambiado

## 3. Servidor y API

- [x] 3.1 Reescribir el enrutado de `herramientas/servidor.js`: `path.posix.normalize`, `/` sirve `index.html`, `/editor` y `/editor/` sirven `herramientas/editor/index.html`, tipos MIME de `.json`, `.woff2` y `.svg`, exportar `crearServidor()` y escuchar solo al ejecutarse directamente en `process.env.HOST ?? '127.0.0.1'`; verificar con `npm start` en Windows que `http://localhost:8080/` da 200 (arregla el 404) y que la IP de red de la máquina no responde
- [x] 3.2 Añadir las rutas `GET/POST /api/pelis` y `PUT/DELETE /api/pelis/:id` sobre `hoja.js`, con los códigos 201/200/409/422/404/413; probar en `pruebas/servidor.test.js` levantando `crearServidor()` en un puerto libre contra una copia temporal del CSV
- [x] 3.3 Añadir las comprobaciones de `Host` (solo `localhost` o `127.0.0.1`), `Origin` igual al host y `content-type: application/json` en escrituras; probar que un `Origin` ajeno, un `Host` ajeno y un `text/plain` dan 403 o 415 y no cambian la copia
- [x] 3.4 Actualizar `compose.yaml` (`HOST=0.0.0.0` y puerto `127.0.0.1:${PUERTO:-8080}:8080`); verificar con `docker compose up` que el juego carga en `http://localhost:8080/` y que la IP de red de la máquina no responde

## 4. Página del editor

- [x] 4.1 Crear `herramientas/editor/index.html`, `editor.css` y `editor.js` con la lista, el buscador (sin distinguir mayúsculas ni tildes) y el aviso sobre los retos; verificar en el navegador que `http://localhost:8080/editor` lista las 45 pelis y que "berlanga" filtra bien
- [x] 4.2 Añadir el formulario generado a partir de `tipos` y `niveles` que devuelve la API (etiqueta con nombre y nivel, agrupado por nivel), en modo nuevo y en modo editar; verificar en el navegador que salen todos los campos y que al elegir una peli se rellenan
- [x] 4.3 Conectar guardar (crear o cambiar) y borrar (con `confirm()`) a la API, con la validación previa en el navegador y la lista de fallos que devuelve el servidor; verificar en el navegador: alta correcta, pista con año rechazada, borrar cancelado sin cambios y borrar confirmado
- [x] 4.4 Manejar el `409`: avisar, conservar el formulario y ofrecer "Recargar la hoja"; verificar editando `datos/pelis.csv` a mano con el editor abierto y guardando después
- [x] 4.5 Comprobar que el editor se usa bien con teclado (orden de foco, etiquetas asociadas a cada campo) y en un ancho de móvil

## 5. Documentación

- [x] 5.1 Añadir al `README.md` la sección del editor (`/editor`, solo con `npm start` o Docker, aviso de los retos, que el servidor escucha solo en la propia máquina y cómo abrirlo a la red con `HOST=0.0.0.0` asumiendo el riesgo); en la tabla "Qué tocar", la fila de pelis apunta también al editor; verificar que los pasos del README funcionan tal como están escritos

## 6. Comprobación de conjunto

- [x] 6.1 Con Docker: dar de alta una peli desde el editor y comprobar que aparece en `datos/pelis.csv` de la máquina, que `docker compose run --rm fila8 npm run revisar` no da fallos y que `git diff` muestra solo esa línea; deshacer después con `git checkout -- datos/pelis.csv`
- [x] 6.2 Pasar `npm test` completo (pruebas nuevas y existentes) con Node local y con Docker
