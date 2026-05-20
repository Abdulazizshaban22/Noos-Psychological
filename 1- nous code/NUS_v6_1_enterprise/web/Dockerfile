# Minimal Next.js runtime
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm i --silent || true
COPY . .
RUN npx next build || true
EXPOSE 3000
CMD ["node","server.js"]
