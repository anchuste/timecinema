# entorno-local Specification

## Purpose

Define cómo se arranca, se prueba y se revisa Fila 8 en una máquina de desarrollo, incluida una vía con Docker que no exige tener Node instalado.

## Requirements

### Requirement: Arranque con un solo comando en Docker
El proyecto SHALL poder arrancarse en una máquina con Docker Desktop, sin Node instalado, con un único comando desde la raíz del repositorio. El juego MUST quedar accesible en `http://localhost:8080`.

#### Scenario: Primer arranque
- **GIVEN** una máquina con Docker Desktop en marcha y sin Node instalado
- **WHEN** se ejecuta `docker compose up` en la raíz del proyecto
- **THEN** el juego carga en `http://localhost:8080` con el reto del día

#### Scenario: Recursos estáticos servidos
- **WHEN** el navegador pide `index.html`, los CSS, los módulos JS, las fuentes y `datos/pelis.csv`
- **THEN** todos responden con código 200 y el juego no muestra el mensaje de error de carga

### Requirement: Cambios visibles sin reconstruir
Los cambios en los archivos del proyecto SHALL verse en el juego al recargar el navegador, sin reconstruir la imagen ni reiniciar el contenedor.

#### Scenario: Editar la hoja de pelis
- **GIVEN** el entorno arrancado con `docker compose up`
- **WHEN** se modifica `datos/pelis.csv` o un archivo de `js/` o `css/` en la máquina y se recarga la página
- **THEN** el navegador recibe la versión modificada

### Requirement: Pruebas y revisión dentro del contenedor
Las pruebas (`npm test`) y la revisión de la hoja (`npm run revisar`) SHALL poder ejecutarse con Docker, con el mismo resultado que con Node 22 instalado en la máquina.

#### Scenario: Pasar las pruebas
- **WHEN** se lanzan las pruebas con Docker
- **THEN** se ejecuta `npm test` sobre el código actual de la máquina y el comando termina con el mismo código de salida que en local

#### Scenario: Revisar la hoja con errores
- **GIVEN** una fila de `datos/pelis.csv` con un fallo que `npm run revisar` detecta
- **WHEN** se lanza la revisión con Docker
- **THEN** se lista el fallo y el comando termina con código distinto de cero

### Requirement: Puerto configurable
El puerto publicado en la máquina SHALL poder cambiarse sin editar archivos del proyecto, para cuando el 8080 esté ocupado. Por defecto MUST ser 8080.

#### Scenario: Puerto ocupado
- **GIVEN** el puerto 8080 en uso por otro programa
- **WHEN** se arranca indicando otro puerto mediante una variable de entorno
- **THEN** el juego queda accesible en ese otro puerto

### Requirement: El arranque sin Docker no cambia
El arranque con Node instalado (`npm start`, `npm test`, `npm run revisar`) MUST seguir funcionando igual que antes de este cambio.

#### Scenario: Arranque con Node local
- **GIVEN** Node 22 instalado en la máquina
- **WHEN** se ejecuta `npm start`
- **THEN** el juego carga en `http://localhost:8080` como hasta ahora
