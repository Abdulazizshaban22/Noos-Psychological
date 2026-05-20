FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps || yarn || true
COPY . .
ENV PORT=3200
EXPOSE 3200
CMD ["npm","run","dev"]
