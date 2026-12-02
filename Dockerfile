FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@10
WORKDIR /app
RUN git clone --depth 1 https://github.com/m71197753/athar.git .
RUN pnpm install --frozen-lockfile --config.strict-dep-builds=false
RUN pnpm --filter @workspace/api-server run build
ARG VITE_CLERK_PUBLISHABLE_KEY=pk_test_ZnJlZS1nbnUtNjkzOC5jbGVyay5hY2NvdW50cy5kZXYk
RUN cd artifacts/athar-students && PORT=3000 BASE_PATH=/ NODE_ENV=production VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY pnpm run build
COPY gateway.mjs /app/gateway.mjs
ENV NODE_ENV=production
EXPOSE 7860
CMD ["node", "/app/gateway.mjs"]
