# Multi-stage production container for a DS7 static build.
# Only `nuxt generate` is accepted: if it fails, the image build fails, so a site without pages is never shipped.
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=dev --no-audit --no-fund
COPY . .
RUN npm run generate && test -f .output/public/index.html

# nginx from Ubuntu LTS, because it ships the Brotli modules (nginx:alpine has gzip only).
# Delete the nginx-brotli.conf line to serve gzip only.
FROM ubuntu:24.04 AS runner
RUN apt-get update \
 && apt-get install -y --no-install-recommends nginx libnginx-mod-http-brotli-static libnginx-mod-http-brotli-filter \
 && rm -rf /var/lib/apt/lists/* /etc/nginx/sites-enabled/default \
 && ln -sf /dev/stdout /var/log/nginx/access.log && ln -sf /dev/stderr /var/log/nginx/error.log
COPY --from=builder /app/node_modules/@ai.all/ds7/templates/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/node_modules/@ai.all/ds7/templates/nginx-brotli.conf /etc/nginx/ds7/brotli.conf
COPY --from=builder /app/node_modules/@ai.all/ds7/templates/nginx-security.conf /etc/nginx/ds7/security.conf
COPY --from=builder /app/.output/public /usr/share/nginx/html
EXPOSE 80
STOPSIGNAL SIGQUIT
CMD ["nginx", "-g", "daemon off;"]
