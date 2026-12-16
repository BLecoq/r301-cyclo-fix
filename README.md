# Cyclo'fix

Fait par :

- Leo Krakovinsky S3A1
- Brian Lecoq S3A1

## Installation

Installer Node.js 24 ou supérieur et PostgreSQL, puis lancer `npm ci`.

Dans la console PostgreSQL, avec un rôle administrateur, créer un utilisateur et
une base si aucune base n'est déjà fournie. Choisir son propre mot de passe.

```sql
CREATE ROLE cyclofix WITH LOGIN PASSWORD 'remplacer_par_un_mot_de_passe_local';
CREATE DATABASE cyclofix OWNER cyclofix;
```

Copier `.env.example` vers `.env`. Renseigner les paramètres `PGHOST`, `PGPORT`,
`PGUSER`, `PGPASSWORD` et `PGDATABASE` de la base. Pour `SESSION_SECRET`, utiliser
une valeur aléatoire d'au moins 32 caractères. Garder `.env` en local.

```sh
psql -h localhost -U cyclofix -d cyclofix -v ON_ERROR_STOP=1 -f database/schema.sql
npm start
```

Le script SQL crée les tables manquantes et conserve les données.
Par défaut, l'accueil est accessible sur http://localhost:3000 et Swagger sur
http://localhost:3000/api-docs.

## Comptes de démonstration

Après avoir créé les tables, lancez `npm run db:seed` pour ajouter les deux comptes.
Vous pouvez relancer la commande sans modifier les comptes existants.

| Email | Mot de passe |
| --- | --- |
| alice@example.com | `VeloAlice2026` |
| sam@example.com | `VeloSam2026` |
