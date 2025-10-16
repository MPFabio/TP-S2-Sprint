# Mini-Stack Front + API + DB

Stack Docker complet avec Frontend (Nginx), API (Node.js) et Base de données (PostgreSQL).

## Architecture

- **Frontend** : Nginx reverse-proxy (port 8082)
- **API** : Node.js/Express (réseau interne)
- **Database** : PostgreSQL (réseau interne)
- **Réseaux** : `frontend` et `backend` (isolation)

## Démarrage rapide

### 1. Configuration
```bash
# Copier le fichier d'environnement
cp env.example .env

# Éditer les variables selon vos besoins
nano .env
```

### 2. Démarrage Production
```bash
# Démarrer tous les services
docker compose --profile prod up -d

# Vérifier le statut
docker compose ps
```

## Tests d'acceptation

### 1. Vérification des services
```bash
# Seul le frontend doit avoir un port publié
docker compose ps

# Test du frontend
curl -sSf http://localhost:8082

# Test de l'API (depuis le container)
docker compose exec api wget -qO- http://localhost:3000/health

# Test de la DB
docker compose exec db sh -c 'pg_isready -U postgres -d app'
```

### 2. Vérification des réseaux
```bash
# Résolution DNS interne
docker compose exec api sh -c 'getent hosts db || ping -c1 db || true'
```

### 3. Vérification non-root
```bash
# L'API ne doit pas tourner en root
docker compose exec api id
```

### 4. Persistance des données
```bash
# Arrêter et redémarrer
docker compose down && docker compose up -d

# Les données doivent être conservées (volume nommé)
docker compose exec db psql -U postgres -d app -c "SELECT 'Data persisted!' as status;"
```

## Structure du projet

```
.
├── compose.yaml              # Configuration principale
├── env.example              # Variables d'environnement exemple
├── .dockerignore            # Exclusion Docker
├── api/                     # API Node.js
│   ├── Dockerfile           # Image production (multi-stage, non-root)
│   ├── .dockerignore        # Exclusions API
│   ├── package.json         # Dépendances Node.js
│   └── server.js            # Code source API
└── front/                   # Frontend Nginx
    ├── Dockerfile           # Image Nginx
    └── nginx.conf           # Configuration reverse-proxy
```

## Endpoints disponibles

- `http://localhost:8082/` - Page d'accueil
- `http://localhost:8082/api/` - API principale (JSON)
- `http://localhost:8082/api/health` - Santé de l'API
- `http://localhost:8082/api/db-health` - Santé de la DB

## Fonctionnalités

### Contraintes respectées

1. **API**
   - Dockerfile multi-stage avec runtime non-root
   - Routes `/` et `/health`
   - Pas d'exposition directe (pas de `ports:`)
   - `.dockerignore` optimisé

2. **DB**
   - PostgreSQL avec volume nommé `postgres_data`
   - Pas d'exposition directe
   - Healthcheck avec `pg_isready`

3. **Front**
   - Un seul port publié : `8082:80`
   - Connecté aux réseaux `frontend` et `backend`
   - Reverse-proxy vers l'API

4. **Réseaux**
   - Réseaux `frontend` et `backend` déclarés
   - Communication par noms de service

5. **Variables**
   - Fichier `.env` avec `env.example`
   - Aucun secret en dur

6. **Profils**
   - Profil `prod` : images figées
   - Profil `dev` : bind mount + hot reload

## Monitoring

```bash
# Logs en temps réel
docker compose logs -f

# Logs d'un service spécifique
docker compose logs -f api

# Statut des healthchecks
docker compose ps
```

## Nettoyage

```bash
# Arrêter les services
docker compose down

# Supprimer les volumes (ATTENTION : perte de données)
docker compose down -v

# Nettoyer les images
docker compose down --rmi all
```

