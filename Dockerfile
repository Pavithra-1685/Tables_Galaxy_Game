FROM node:24-slim
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3001
ENV DB_PATH=/data/tables-galaxy.db

EXPOSE 3001
VOLUME ["/data"]

CMD ["node", "server/index.ts"]
