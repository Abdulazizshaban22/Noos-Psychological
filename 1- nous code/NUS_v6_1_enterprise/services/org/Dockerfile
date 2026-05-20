FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm i --silent || true
COPY . .
EXPOSE 8020
CMD ["npm","start"]
