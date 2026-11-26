# Etapa 1: Compilación de la aplicación React con Ionic y Vite
FROM node:22-alpine AS build

WORKDIR /app

# Copia de manifiestos para aprovechar el caché de capas de Docker
COPY package*.json ./
RUN npm ci

# Copia del código fuente y compilación de producción
COPY . .
RUN npm run build

# Etapa 2: Servidor web ultraligero Nginx para producción
FROM nginx:alpine-slim

# Copia de la configuración personalizada para SPA (Single Page Application)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia de los artefactos estáticos generados por Vite
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
