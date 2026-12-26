# Spec Delta

## Purpose

Permite mantener la hoja de pelis del juego (alta, edición y borrado) desde una página del servidor de desarrollo, con las mismas comprobaciones que `npm run revisar`, sin editar el CSV a mano.

## ADDED Requirements

### Requirement: Página del editor en el servidor de desarrollo
El servidor de desarrollo SHALL servir el editor en `/editor`. La página MUST listar todas las pelis de `datos/pelis.csv` mostrando al menos título, año y director, y MUST permitir filtrar la lista por título, director o año.

#### Scenario: Abrir el editor
- **GIVEN** el servidor de desarrollo arrancado
- **WHEN** se abre `http://localhost:8080/editor`
- **THEN** se ve la lista con todas las pelis de la hoja

#### Scenario: Buscar
- **WHEN** se escribe "berlanga" en el buscador
- **THEN** la lista muestra solo las pelis cuyo título, director o año contienen ese texto, sin distinguir mayúsculas ni tildes

### Requirement: Formulario con todas las columnas
El formulario de una peli SHALL tener un campo por cada columna de la hoja: `id`, `titulo`, `anio` y un campo por cada tipo de pista definido en la configuración, etiquetado con su nombre visible y su nivel. Un tipo de pista que se añada a la configuración MUST aparecer en el formulario sin tocar el editor.

#### Scenario: Etiquetas de las pistas
- **WHEN** se abre el formulario
- **THEN** el campo `lugar` aparece como "Dónde pasa (nivel 1)" y el campo `emojis` como "En emojis (nivel 3)"

### Requirement: Añadir una peli
El editor SHALL permitir crear una peli nueva y guardarla en `datos/pelis.csv`. La fila MUST quedar en su posición por año de estreno, y detrás de las pelis ya existentes del mismo año.

#### Scenario: Alta correcta
- **GIVEN** un formulario nuevo con id `amelie`, título, año 2001 y las pistas mínimas de cada nivel
- **WHEN** se guarda
- **THEN** `datos/pelis.csv` tiene una fila más con esos datos, situada detrás de la última peli de 2001, y `npm run revisar` no encuentra fallos

#### Scenario: Id repetido
- **WHEN** se intenta crear una peli con un id que ya existe
- **THEN** no se guarda y el editor indica que el id está repetido

### Requirement: Editar una peli
El editor SHALL permitir cambiar cualquier campo de una peli existente, incluido el id, y guardar el cambio en su fila. Si cambia el año, la fila MUST moverse a su nueva posición por año.

#### Scenario: Corregir una pista
- **WHEN** se cambia el texto de la pista `curiosidad` de una peli y se guarda
- **THEN** en el CSV cambia solo esa celda de esa fila

#### Scenario: Cambiar el año
- **WHEN** se cambia el año de una peli de 1953 a 1963 y se guarda
- **THEN** la fila pasa a estar entre las pelis de 1963 y las posteriores

### Requirement: Borrar una peli
El editor SHALL permitir borrar una peli tras pedir confirmación explícita.

#### Scenario: Borrar con confirmación
- **WHEN** se pulsa borrar en una peli y se confirma
- **THEN** su fila desaparece del CSV y el resto de filas no cambia

#### Scenario: Cancelar el borrado
- **WHEN** se pulsa borrar y se cancela la confirmación
- **THEN** el CSV no cambia

### Requirement: Validación antes de guardar
Antes de guardar una peli, el editor y el servidor SHALL aplicarle las mismas comprobaciones que `npm run revisar`: id y título, id único, año válido, pistas mínimas por nivel, pistas sin años y sin el título. Si alguna falla, MUST NOT escribirse nada y los fallos MUST mostrarse junto al formulario.

#### Scenario: Pista con el año
- **WHEN** se intenta guardar una peli con la pista "Se estrenó en 1994"
- **THEN** no se guarda y se muestra que esa pista lleva un año

#### Scenario: Faltan pistas de un nivel
- **WHEN** se intenta guardar una peli con una sola pista de nivel 1
- **THEN** no se guarda y se muestra cuántas pistas de nivel 1 hacen falta

#### Scenario: Petición directa al servidor con datos no válidos
- **WHEN** llega al servidor una petición de guardado con una peli que no pasa las comprobaciones, aunque no venga del formulario
- **THEN** el servidor responde con error, indica los fallos y no modifica el CSV

### Requirement: Formato de la hoja intacto
Al guardar, el CSV SHALL conservar el formato actual: separador punto y coma, UTF-8 sin BOM, saltos de línea LF, la misma cabecera y el mismo orden de columnas. Los textos con punto y coma, comillas o saltos de línea MUST escribirse entre comillas, de forma que el juego los lea igual que se escribieron.

#### Scenario: Texto con punto y coma y comillas
- **WHEN** se guarda una pista con el texto `Dijo "vale; adiós"`
- **THEN** el juego y `npm run revisar` leen exactamente `Dijo "vale; adiós"`

#### Scenario: Guardar sin cambios
- **WHEN** se abre una peli y se guarda sin modificar nada
- **THEN** el archivo queda idéntico byte a byte

### Requirement: Sin pisar cambios externos
Si `datos/pelis.csv` ha cambiado en disco después de que el editor lo cargara, por ejemplo porque se ha editado en Excel, el servidor SHALL rechazar el guardado y el editor MUST pedir que se recargue, sin perder lo escrito en el formulario.

#### Scenario: Hoja cambiada por fuera
- **GIVEN** el editor abierto con la hoja cargada
- **WHEN** se modifica `datos/pelis.csv` en otro programa y después se guarda desde el editor
- **THEN** no se escribe nada, el editor avisa de que la hoja ha cambiado y el formulario conserva lo escrito

### Requirement: Solo accesible desde la propia máquina
El editor y su API de escritura SHALL estar disponibles solo con el servidor de desarrollo y solo desde la propia máquina. El servidor MUST NOT aceptar peticiones de escritura originadas en otra web.

#### Scenario: Otra máquina de la red
- **WHEN** otro equipo de la red local intenta abrir `http://<ip-de-la-máquina>:8080/editor`
- **THEN** no obtiene respuesta

#### Scenario: Petición desde otra web
- **WHEN** una página de otro origen abierta en el navegador intenta enviar un guardado a `http://localhost:8080`
- **THEN** el servidor la rechaza y el CSV no cambia

#### Scenario: Web publicada
- **WHEN** el juego se publica como archivos estáticos, sin el servidor de desarrollo
- **THEN** no existe ninguna forma de modificar la hoja desde la web

### Requirement: Aviso sobre los retos
El editor SHALL avisar, de forma visible, de que añadir o borrar pelis cambia los retos diarios, incluido el de hoy.

#### Scenario: Ver el aviso
- **WHEN** se abre el editor
- **THEN** se ve el aviso sobre los retos antes de guardar nada
