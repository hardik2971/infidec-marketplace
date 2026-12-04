---
title: Database & Migrations
description: How VoxPilot stores data in PostgreSQL with pgvector or embedded PGlite, how to create the database, run migrations, seed demo data and change the schema safely.
---

VoxPilot keeps all of its data in **one PostgreSQL database**: workspaces, users, agents, contacts, campaigns, calls, the credit ledger, the job queue and the knowledge-base embeddings. The schema is defined with **Drizzle ORM** in `apps/api/src/db/schema.ts` and applied with SQL migrations in `apps/api/drizzle/`.

## Two database modes

| Mode | When | Set up with |
|---|---|---|
| **Embedded PGlite** | Local development, demos, quick tests | Leave `DATABASE_URL` empty. Data lives in `PGLITE_DATA_DIR` (default `./data/pglite`). |
| **PostgreSQL 14+ with pgvector** | Production, and any setup with a separate worker | Set `DATABASE_URL=postgresql://user:password@host:5432/voxpilot`. |

PGlite is a full PostgreSQL (with `pgvector`) running inside the Node.js process. It is convenient, but **only one process can open it**, so the worker always runs inside the API process and the standalone worker refuses to start. Use PostgreSQL for production.

:::warning pgvector is required
The knowledge base stores embeddings in a `vector` column. The migration runner executes `CREATE EXTENSION IF NOT EXISTS vector;` before anything else, so the `pgvector` package must be installed on the database server. On managed PostgreSQL, check that the provider supports the `vector` extension.
:::

## Create the PostgreSQL database by hand

The Ubuntu script does this for you. For a manual install, or a managed database, run as a PostgreSQL superuser:

```sql title="psql"
CREATE ROLE voxpilot LOGIN PASSWORD 'choose-a-strong-password';
CREATE DATABASE voxpilot OWNER voxpilot;
\c voxpilot
CREATE EXTENSION IF NOT EXISTS vector;
```

Then set the connection string in `.env`:

```bash title=".env"
DATABASE_URL=postgresql://voxpilot:choose-a-strong-password@127.0.0.1:5432/voxpilot
DB_POOL_MAX=10
```

Creating the extension as a superuser first avoids permission errors, because the `voxpilot` role usually cannot create extensions itself.

## Run migrations

```bash title="Terminal"
npm run db:migrate
```

The runner (`apps/api/src/db/migrate.ts`):

1. creates the `vector` extension (and `pgcrypto` where allowed);
2. applies every SQL file in `apps/api/drizzle/` that has not run yet, in order;
3. prints `✔ Migrations applied` with the database type.

Migrations are tracked by Drizzle, so running the command again is safe: it applies nothing new and prints the same `✔ Migrations applied` line.

:::warning Run it after every update
With PostgreSQL, the API does **not** apply migrations when it starts. After new code arrives (`git pull` or a new package), run `npm run db:migrate` and then `pm2 restart all`, or use `update-ubuntu.sh`, which does both. Skipping it causes errors such as *relation "..." does not exist*. See [Troubleshooting](doc:installation/troubleshooting#database-errors-after-an-update).
:::

| Setup | Who runs migrations |
|---|---|
| Embedded PGlite | The API runs them automatically on every start. |
| PostgreSQL with PM2 | **You**, with `npm run db:migrate` after each update. `deploy-ubuntu.sh` and `update-ubuntu.sh` do it for you. |
| Docker image | The container runs `node dist/migrate.js` before starting the API. |

:::tip Back up before migrating
Always back up the database before applying a new release. `update-ubuntu.sh` makes a compressed `pg_dump` in `~/voxpilot-backups/` before it migrates. See [Updates, Backups & Monitoring](doc:installation/backups).
:::

## Base data and the first Super Admin

Every time the API starts it checks the database and, only if they are missing, creates:

- the default **plans** (Starter, Growth, Scale, Enterprise);
- the default **credit packages** (Boost, Pro Pack, Business Pack, Enterprise Pack);
- the first **Super Admin**, from `SEED_SUPERADMIN_EMAIL` and `SEED_SUPERADMIN_PASSWORD`.

In production, a Super Admin is **not** created while the password is empty or still the demo value `SuperAdmin@123`; the API logs a warning instead. Set a strong password and restart. See [Super Admin & First Workspace](doc:installation/first-workspace).

## Demo data

```bash title="Terminal"
npm run db:seed                     # load the demo workspaces (skipped if already present)
npm run db:seed -- --force          # rebuild the demo data
npm run db:seed -- --workspace-only # add only the demo workspace (for a public demo site)
```

The full seed adds the Brightline Solar workspace, its team accounts, five more tenants, about 400 calls, a full CRM pipeline, an announcement and sample jobs. Use it **only** on local or test installs.

`--workspace-only` adds just the demo workspace and its owner login (`SEED_DEMO_EMAIL` / `SEED_DEMO_PASSWORD`). It never deletes anything and does nothing if the workspace or the e-mail already exists. Use it together with `DEMO_MODE=true` on a public demo server. See [Demo Mode & Demo Logins](doc:installation/demo-mode).

On a server installed with the script, run `source ~/.voxpilot/env` first so the commands use VoxPilot's own Node.js. In Docker, use `docker compose -f infrastructure/docker/docker-compose.yml exec api node dist/seed.js` (add `--workspace-only` if needed).

:::danger Never seed production
`db:seed` creates accounts with publicly documented passwords. On a live server, rely on the automatic base data described above.
:::

## Reset (development only)

```bash title="Terminal"
npm run db:reset
npm run db:migrate
npm run db:seed
```

`db:reset` deletes the PGlite folder, or drops and recreates the `public` and `drizzle` schemas on PostgreSQL, and clears `STORAGE_DIR`. It refuses to run when `NODE_ENV=production`.

## Changing the schema

If you customise VoxPilot and need new tables or columns:

1. Edit `apps/api/src/db/schema.ts`.
2. Run `npm run db:generate`. Drizzle Kit writes a new SQL file to `apps/api/drizzle/`.
3. Review the generated SQL, then commit it with your change.
4. Run `npm run db:migrate` locally and `npm test`.
5. Deploy; the update script applies the new migration.

Never edit a migration that has already run on a live database. Add a new one instead. See [Data Model (PostgreSQL)](doc:api/data-model).

## Connection and scaling tips

- `DB_POOL_MAX` is **per process**. The API and each worker open their own pool, so the total is `DB_POOL_MAX × processes`. Keep it below your database's connection limit.
- The job queue lives in the `jobs` table and uses `FOR UPDATE SKIP LOCKED`, so several workers can share one database safely.
- Use automated backups with point-in-time recovery on managed PostgreSQL.

**Next:** [Ubuntu Server Deployment →](doc:installation/ubuntu-server)
