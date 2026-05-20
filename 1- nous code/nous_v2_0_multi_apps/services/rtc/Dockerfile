FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps || yarn || true
COPY . .
EXPOSE 4003
CMD ["npm","run","start"]
