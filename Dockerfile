# Build the VitePress site, then serve the static files.
# The runtime image listens on 8080 and runs as the nginx user (uid 101).
# Writable paths are /tmp and /var/cache/nginx so a read-only root works
# when those two directories are emptyDir volumes.

FROM node:26-bookworm-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30.6-alpine3.24
# The published nginx image lags Alpine package updates. Upgrade as root so
# the runtime gets current brotli-libs, libcrypto3, and libssl3, then drop
# back to uid 101.
USER root
RUN apk upgrade --no-cache
COPY deploy/nginx.conf /etc/nginx/nginx.conf
COPY deploy/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build --chown=101:101 /src/dist /usr/share/nginx/html
EXPOSE 8080
USER 101
