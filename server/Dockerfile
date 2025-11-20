FROM node:18
WORKDIR /app
COPY package.json package.json
COPY . .
RUN npm install --production
EXPOSE 4000
CMD ["npm","start"]
