# Fila 8

Juego de cine: lees las pistas de una peli y la colocas en una línea temporal. Un reto al día, igual para todos.

No necesita instalar nada ni tiene paso de compilación. Con Node 22:

    npm start          # http://localhost:8080
    npm test           # reglas, retos y pistas
    npm run revisar    # busca errores en la hoja de pelis

(Abrir `index.html` con doble clic no funciona: el navegador no deja leer la hoja de pelis sin servidor.)

### Con Docker

Si no tienes Node 22, con Docker Desktop abierto:

    docker compose up                                # http://localhost:8080 (Ctrl+C para parar)
    docker compose run --rm fila8 npm test           # pruebas
    docker compose run --rm fila8 npm run revisar    # revisar la hoja de pelis

Los cambios en el código y en la hoja se ven al recargar el navegador, sin reconstruir nada. Si el 8080 está ocupado, se cambia el puerto con `PUERTO`:

    PUERTO=3000 docker compose up                    # bash
    $env:PUERTO=3000; docker compose up              # PowerShell

Si Docker Desktop no está abierto, `docker compose` falla con un error de conexión ("failed to connect to the docker API").

El servidor solo responde en tu propia máquina (`localhost`), porque el editor de pelis escribe en la hoja. Para abrir el juego desde el móvil por la red, `HOST=0.0.0.0 npm start` (en PowerShell, `$env:HOST='0.0.0.0'; npm start`). El editor seguirá rechazando lo que no llegue por `localhost`, pero el resto de la carpeta queda a la vista de la red mientras esté así.

## Qué tocar para cambiar cada cosa

| Quiero cambiar | Archivo |
|---|---|
| Número de pelis, puntos, hora del reto, colores por década | `js/config.js` |
| Activar, quitar o mover de nivel un tipo de pista | `tipos`, en `js/config.js` |
| Pelis y pistas | el editor (`http://localhost:8080/editor`) o `datos/pelis.csv` |
| Cualquier frase que se lee | `js/textos.js` |
| Colores generales y letra | principio de `css/base.css` |

### Añadir una peli

Lo más cómodo es el editor: con `npm start` o `docker compose up`, abre `http://localhost:8080/editor`. Lista las pelis, deja añadir, corregir y borrar, y no guarda nada que `npm run revisar` daría por malo. Guarda en `datos/pelis.csv`, así que luego se hace commit como siempre (y si algo sale mal, `git checkout -- datos/pelis.csv`). Solo existe con el servidor de desarrollo: la web publicada no tiene editor.

Ojo: añadir o borrar pelis cambia los retos diarios, también el de hoy (ver "Pendiente antes de publicarlo").

A mano: una fila más en `datos/pelis.csv` (guardar como "CSV UTF-8", separado por punto y coma). Las casillas vacías se saltan. Hacen falta al menos dos pistas de nivel 1, una de nivel 2 y una de nivel 3. El año es el del estreno en su país. Después, `npm run revisar`.

### Añadir un tipo de pista

Una línea en `tipos` y una columna con el mismo nombre en el CSV. Nada más.

## Cómo está organizado

    datos/          la hoja de pelis
    css/, fuentes/  aspecto (Bowlby One y Chivo, licencia OFL)
    js/config.js    ajustes
    js/textos.js    frases
    js/juego/       reglas; no tocan la pantalla y se prueban solas
    js/ui/          lo que se ve; no decide nada
    js/util/        azar, fechas y guardado
    js/main.js      une las piezas
    pruebas/        npm test
    herramientas/   servidor local y revisor de la hoja

`js/juego/motor.js` recibe un estado y devuelve otro. Para jugar en salas, ese mismo archivo puede correr en el servidor.

## Pendiente antes de publicarlo

- Los retos se calculan en el navegador: al añadir pelis cambian los días futuros y el de hoy. Hay que generarlos antes y guardarlos por fecha.
- Las respuestas viajan al navegador. Si hay clasificación, tiene que validar un servidor.
- Repasar los datos de cada peli con una segunda fuente.
- Comprobar el nombre en la OEPM y la EUIPO.
