
FROM node:18-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
ENV ADMIN_TOKEN=super-secret-token
CMD ["node", "server.js"]
