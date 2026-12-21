FROM node:22-slim AS base
RUN npm install --global pnpm@12.16.1
WORKDIR /pedidos
COPY . .

# Una imagen por servicio, con sus dependencias y nada más
FROM base AS servicio
ARG PAQUETE
ARG CARPETA
RUN pnpm install --frozen-lockfile --filter "${PAQUETE}..."
WORKDIR /pedidos/${CARPETA}
USER node
CMD ["node", "--import", "tsx", "src/principal.ts"]

FROM base AS construir-web
RUN pnpm install --frozen-lockfile && pnpm --filter app-cliente build

FROM nginx:1.29 AS web
COPY infra/gateway.conf /etc/nginx/conf.d/default.conf
COPY --from=construir-web /pedidos/app-cliente/dist /usr/share/nginx/html
