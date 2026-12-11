
# Stage 1: Build React frontend
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ENV VITE_API_BASE_URL=/api

RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:alpine

# Copy production React build
COPY --from=build /app/dist /usr/share/nginx/html

# Keep the Nginx configuration as an environment template
COPY nginx.conf /etc/nginx/templates/default.conf.template

# Default backend hostname for production
ENV BACKEND_HOST=inframind-backend-container

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
