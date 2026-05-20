FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps || yarn || true
COPY . .
ENV PORT=3100
EXPOSE 3100
CMD ["npm","run","dev"]
