# Fila 8 en local sin instalar Node: docker compose up
FROM node:22-alpine
WORKDIR /app
COPY . .
USER node
EXPOSE 8080
CMD ["npm", "start"]
