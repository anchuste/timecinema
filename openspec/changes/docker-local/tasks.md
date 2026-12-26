# Tasks

## 1. Imagen y arranque

- [x] 1.1 Crear `.dockerignore` (excluye `.git`, `openspec`, `.claude`, `.agents`, `node_modules`, `.env*`) y comprobar con `docker build` que el contexto que se envía no incluye esas carpetas
- [x] 1.2 Crear `Dockerfile` sobre `node:22-alpine`: `WORKDIR /app`, `COPY . .`, usuario `node`, `EXPOSE 8080`, `CMD ["npm", "start"]`; verificar que `docker build -t fila8 .` termina sin errores
- [x] 1.3 Crear `compose.yaml` con el servicio `fila8` (build local, volumen `.:/app`, puerto `${PUERTO:-8080}:8080`, `init: true`); verificar que con `docker compose up` responden con 200 `http://localhost:8080/`, `/datos/pelis.csv`, `/js/main.js` y una fuente de `/fuentes/`, y que el juego carga en el navegador
- [x] 1.4 Verificar que Ctrl+C (o `docker compose down`) para el contenedor en menos de 2 segundos

## 2. Pruebas y revisión con Docker

- [x] 2.1 Verificar que `docker compose run --rm fila8 npm test` pasa todas las pruebas y devuelve código 0
- [x] 2.2 Verificar que `docker compose run --rm fila8 npm run revisar` devuelve 0 con la hoja actual, y distinto de 0 tras meter temporalmente un fallo en `datos/pelis.csv` (por ejemplo, un año en una pista); deshacer el fallo después

## 3. Documentación

- [x] 3.1 Añadir al `README.md` una sección "Con Docker" con `docker compose up`, cómo lanzar pruebas y revisión, cómo cambiar el puerto con `PUERTO` (bash y PowerShell) y el aviso de que Docker Desktop tiene que estar en marcha; verificar que cada comando del README funciona tal como está escrito

## 4. Comprobación de conjunto

- [x] 4.1 Con el entorno arrancado, cambiar un texto de `js/textos.js` y comprobar que aparece al recargar el navegador sin reiniciar el contenedor; deshacer el cambio
- [x] 4.2 Arrancar con `PUERTO=3000` y comprobar que el juego responde en `http://localhost:3000`
- [x] 4.3 Comprobar que `npm start` y `npm test` con Node local siguen funcionando igual que antes del cambio
