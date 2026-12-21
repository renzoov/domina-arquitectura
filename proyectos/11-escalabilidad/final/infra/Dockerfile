FROM node:22-slim AS base
RUN npm install --global pnpm@12.16.1
WORKDIR /pedidos
COPY . .
RUN pnpm install --frozen-lockfile

FROM base AS api
WORKDIR /pedidos/api
USER node
# Sin pnpm en el medio: así el proceso recibe la señal de apagado, y puede cerrar con calma
CMD ["node", "--import", "tsx", "src/principal.ts"]

FROM base AS construir-web
RUN pnpm --filter app-cliente build

FROM nginx:1.29 AS web
COPY infra/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construir-web /pedidos/app-cliente/dist /usr/share/nginx/html
