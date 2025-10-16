FROM nginx:alpine

# Installer wget pour le healthcheck
RUN apk add --no-cache wget

# Copier la configuration nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Exposer le port 80
EXPOSE 80

# Healthcheck pour nginx
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/health || exit 1

# Commande par défaut de nginx
CMD ["nginx", "-g", "daemon off;"]

