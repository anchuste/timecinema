# Design

## Context

Ver proposal.md para la motivación y `specs/editor-pelis/spec.md` para los requisitos.

Estado actual que condiciona el diseño:

- `herramientas/servidor.js` es un servidor estático de 20 líneas. Escucha en todas las interfaces, normaliza la ruta con `path.normalize` (en Windows convierte `/` en `\`, y por eso la raíz da 404) y arranca al importarse.
- `js/juego/pelis.js` ya tiene `leerCsv`, `leerPelis` y `revisarPelis`, en módulos ES que funcionan igual en el navegador que en Node. `leerPelis` se queda solo con `id`, `titulo`, `anio` y las pistas de `tipos`, y descarta cualquier otra columna.
- `datos/pelis.csv`: UTF-8 sin BOM, LF, termina en salto de línea, sin comillas, 15 columnas en todas las filas, ordenado por año.
- En Docker la carpeta está montada, así que escribir el CSV desde el contenedor lo escribe en la máquina.

## Goals / Non-Goals

**Goals:**
- Reutilizar `leerCsv` y `revisarPelis` tal cual, para que el editor y `npm run revisar` no puedan discrepar.
- Que un guardado toque solo la fila afectada, para que el diff en git sea limpio.

**Non-Goals:**
- Un framework de interfaz o un sistema de rutas genérico.
- Editar `js/config.js` (tipos de pista, niveles) desde el editor.
- Deshacer en el propio editor. Para eso está git.

## Decisions

### El editor trabaja con registros completos, no con `leerPelis`
El editor y el servidor trabajan con la cabecera y las filas tal como salen de `leerCsv`, como objetos `{columna: texto}` con todas las columnas. Así no se pierde ninguna columna que no esté en `tipos`, por ejemplo una desactivada o una nueva que aún no se ha configurado. Para validar, se convierte el registro con la misma lógica de `leerPelis`, que se extrae a una función `aPeli(registro, tipos)` y `leerPelis` pasa a usar. `leerPelis` no cambia de comportamiento.
- Alternativa descartada: editar sobre el resultado de `leerPelis`. Perdería columnas y cambiaría el archivo al guardar.

### `escribirCsv` en `js/juego/pelis.js`
Es la inversa de `leerCsv`: separa con `;`, termina cada fila en `\n` y pone comillas solo cuando la celda contiene `;`, `"`, `\r` o `\n` (doblando las comillas internas). Como la hoja actual no tiene comillas, leer y volver a escribir da el mismo archivo byte a byte. Una prueba lo comprueba con la hoja real.

### Lógica de la hoja separada del HTTP: `herramientas/hoja.js`
Contiene funciones sin nada de HTTP, que reciben la ruta del CSV y la configuración:
- `cargar()` devuelve `{ version, cabecera, filas }`. `version` es el SHA-1 del contenido del archivo.
- `crear(version, registro)`, `cambiar(version, idAnterior, registro)` y `borrar(version, id)` devuelven la nueva `version`, o lanzan un error con su tipo: `conflicto`, `invalida` (con la lista de fallos) o `no-existe`.

Cada operación vuelve a leer el archivo, compara su `version` con la recibida (si no coincide, `conflicto`), valida, aplica el cambio en memoria y escribe en un archivo temporal de la misma carpeta, que después se renombra sobre el original. El renombrado evita dejar la hoja a medias si algo falla al escribir.
Se puede probar con una copia temporal del CSV, sin levantar el servidor.

### Validación: `revisarPelis` sobre la peli editada, más el id único
Se valida solo la peli que se guarda (`revisarPelis([aPeli(registro)], config)`), y aparte se comprueba que su id no lo tenga otra fila. Si se validara la hoja entera, un fallo que ya existiera en otra fila (por ejemplo, una edición a mano) impediría guardar cualquier cosa. El editor hace la misma validación en el navegador para avisar antes de enviar, pero la que manda es la del servidor.

### Orden por año
- Al crear: la fila se inserta detrás de la última fila con año menor o igual.
- Al editar sin cambiar el año: se sustituye en su sitio.
- Al editar cambiando el año: se quita y se inserta con la regla anterior.
- Al borrar: se quita la fila.

### API
Todas las respuestas son JSON.

| Método y ruta | Cuerpo | Respuesta correcta |
|---|---|---|
| `GET /api/pelis` | | `{ version, cabecera, filas, tipos, niveles }` |
| `POST /api/pelis` | `{ version, peli }` | `201 { version }` |
| `PUT /api/pelis/:id` | `{ version, peli }` | `200 { version }` |
| `DELETE /api/pelis/:id?version=…` | | `200 { version }` |

Errores:
- `409`: conflicto.
- `422 { fallos }`: datos no válidos o id repetido.
- `404`: id inexistente.
- `403`: origen u host no permitidos.
- `413`: cuerpo de más de 1 MB.

`GET` también devuelve `tipos` y `niveles` de `js/config.js`, así el formulario se construye con los nombres y niveles reales sin duplicarlos.

### Seguridad: escucha local, host y origen
- `servidor.js` escucha en `process.env.HOST ?? '127.0.0.1'`, así que con `npm start` nadie de la red llega.
- En `compose.yaml`: `HOST=0.0.0.0` dentro del contenedor (si no, Docker no podría reenviar el puerto) y el puerto se publica como `127.0.0.1:${PUERTO:-8080}:8080`.
- Las peticiones a `/api/` exigen que la cabecera `Host` sea `localhost` o `127.0.0.1` (con cualquier puerto). Esto bloquea el DNS rebinding.
- Las de escritura exigen además que `Origin`, si viene, sea igual a `http://` + `Host`, y que el cuerpo sea `application/json`. Una web ajena no puede mandar JSON a otro origen sin un preflight CORS que el servidor nunca autoriza.
- Alternativa descartada: una contraseña. No aporta nada si el servidor solo es accesible desde la propia máquina, y es justo lo que se decidió no hacer (solo en local).

### Enrutado y arreglo de la raíz
La ruta de la URL se normaliza con `path.posix.normalize`, que mantiene `/` en todos los sistemas y elimina los `..`. Después se resuelve en este orden:
1. `/api/pelis…` va a la API.
2. `/editor` y `/editor/` sirven `herramientas/editor/index.html`.
3. `/` sirve `index.html`.
4. Cualquier otra ruta, el archivo estático, como ahora.

Se añaden `.json`, `.woff2` y `.svg` a los tipos MIME.
`servidor.js` exporta `crearServidor()` y solo escucha si se ejecuta directamente. Así las pruebas pueden levantarlo en un puerto libre.

### La página del editor en `herramientas/editor/`
`herramientas/editor/` contiene `index.html`, `editor.js` y `editor.css`. Está fuera de la raíz pública "lógica" del juego: si algún día se publican solo `index.html`, `css/`, `js/`, `datos/` y `fuentes/`, el editor no va. Aunque se publicara por error, sin el servidor de desarrollo no puede guardar.
- Usa el `h()` de `js/ui/dom.js`, `leerCsv` y `revisarPelis` de `js/juego/pelis.js`, y las fuentes de `css/fuentes.css`.
- Los textos del editor van en el propio `editor.js`, porque `js/textos.js` es para quien juega.
- Composición: buscador y lista a la izquierda, formulario a la derecha. En móvil, uno debajo del otro.
- Los campos de las pistas se agrupan por nivel, y cada uno lleva su etiqueta y su nivel ("Dónde pasa (nivel 1)").
- Fallos: se muestran encima del botón de guardar. En un `409` se mantiene el formulario y se ofrece "Recargar la hoja", que carga la hoja nueva sin borrar lo escrito.
- Borrar: usa `confirm()` del navegador, que es suficiente para una herramienta local.

## Risks / Trade-offs

- [Al añadir o borrar pelis cambian los retos de hoy y de los días siguientes] → Fuera de alcance (pendiente en el README). El editor lo avisa.
- [Excel tiene el CSV abierto y bloqueado en Windows] → El renombrado falla. El servidor responde `500` con un mensaje claro ("cierra la hoja en Excel") y el archivo no se toca.
- [El renombrado sobre un archivo montado en Docker desde Windows] → Funciona con los montajes de Docker Desktop. Se comprueba en las tareas. Si fallara, se escribiría directamente en el archivo.
- [Un `HOST=0.0.0.0` puesto a mano expone la escritura a la red] → La comprobación de `Host` sigue rechazando las peticiones que no van a localhost. El README lo advierte.
- [Cambiar `listen` a `127.0.0.1`] → Quien abriera el juego desde el móvil por la IP de la red deja de poder hacerlo. Se puede seguir con `HOST=0.0.0.0 npm start`. Lo documenta el README.

## Migration Plan

No hay datos que migrar. El CSV conserva su formato. Para deshacerlo se revierte el commit: el juego no depende de nada nuevo.

## Open Questions

- Qué acciones del editor tienen atajos de teclado (por ejemplo, Ctrl+S para guardar). Se puede decidir durante la implementación sin cambiar specs ni tareas.
