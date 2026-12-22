FROM node:22-alpine
WORKDIR /node
ENV NODE_ENV=production
COPY package.json yarn.lock .puppeteerrc.cjs ./
RUN yarn --production --pure-lockfile
COPY . .
RUN yarn build && chown -R node:node /node
USER node
EXPOSE 4000
CMD ["yarn", "start:prod"]
