# Build stage
FROM node:20-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:stable-alpine
COPY --from:build /app/dist /usr/share/nginx/html
# Cloud Run은 기본적으로 8080 포트를 사용합니다.
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
