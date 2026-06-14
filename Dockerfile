# Этап 1: Сборка (Builder)
FROM node:22.18.0-alpine AS builder

WORKDIR /app

# Копируем файлы пакетов и устанавливаем зависимости
COPY package*.json ./
RUN npm ci

# Копируем весь исходный код
COPY . .

# Принимаем переменные окружения для сборки Vite
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Собираем статику в папку dist
RUN npm run build

# Этап 2: Продакшен сервер (Nginx)
FROM nginx:alpine

# Удаляем стандартный конфиг Nginx и ставим наш
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d

# Копируем собранные файлы из первого этапа
COPY --from=builder /app/dist /usr/share/nginx/html

# Открываем 80 порт (внутри контейнера)
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]