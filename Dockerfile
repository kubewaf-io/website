# Build the VitePress site, then serve the static files.
# The runtime image listens on 8080 and runs as the nginx user (uid 101).
# Writable paths are /tmp and /var/cache/nginx so a read-only root works
# when those two directories are emptyDir volumes.

FROM node:22-bookworm-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27.5-alpine3.21
COPY deploy/nginx.conf /etc/nginx/nginx.conf
COPY deploy/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build --chown=101:101 /src/dist /usr/share/nginx/html
EXPOSE 8080
USER 101
