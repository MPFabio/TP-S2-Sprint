# Stage de build
FROM node:18-alpine AS builder

# Installer les dépendances système nécessaires pour la compilation
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm install --omit=dev && npm cache clean --force

# Stage de production
FROM node:18-alpine AS production

# Créer un utilisateur non-root
RUN addgroup -S app && adduser -S -G app app

# Installer les dépendances runtime nécessaires
RUN apk add --no-cache dumb-init wget

WORKDIR /app

# Copier les node_modules depuis le stage builder
COPY --from=builder /app/node_modules ./node_modules

# Copier le code source
COPY --chown=app:app . .

# Changer vers l'utilisateur non-root
USER app

# Exposer le port
EXPOSE 3000

# Utiliser dumb-init pour gérer les signaux correctement
ENTRYPOINT ["dumb-init", "--"]

# Commande de démarrage
CMD ["node", "server.js"]

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1
