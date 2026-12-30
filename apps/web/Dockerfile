FROM node:22-slim
RUN npm install -g pnpm@10.34.10
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
# The API address is fixed when the image is built, so staging and production are built separately.
ARG NEXT_PUBLIC_API_URL=https://api-production-ba5174bf.up.railway.app
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN test -n "$NEXT_PUBLIC_API_URL" && pnpm build && chown -R node:node .next

USER node
ENV NODE_ENV=production
EXPOSE 3000
CMD ["./node_modules/.bin/next", "start", "--port", "3000"]
