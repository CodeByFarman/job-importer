FROM node:18
WORKDIR /app
COPY package.json package.json
COPY . .
RUN npm install --production
EXPOSE 3000
CMD ["npm","start"]
