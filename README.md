# Vernora

An offline-first language-learning platform that prepares learners for real conversations.
The first course teaches **Korean** to English- and Vietnamese-speaking learners (A0 → practical A1, plus selected A2 travel/social scenarios).

> After completing a level, the learner should be able to perform the real-world scenarios associated with that level.

## What makes it different

- Scenario-based lessons (order food, ask directions, check into a hotel) instead of isolated drills
- Production-heavy exercises: learners speak and write from lesson one
- Works fully offline after content is downloaded; progress syncs safely later
- Natural speech: politeness levels, slang, texting conventions, and cultural context
- Personal error memory: the app remembers *your* recurring mistakes and reviews them
- Free core curriculum; AI is a supporting feature with deterministic fallbacks, never a dependency

## Repository structure

```text
vernora/
├── apps/
│   └── learner/     # Expo (React Native Web) learner app — web today, mobile later
├── services/
│   └── api/         # Spring Boot modular monolith
├── packages/
│   └── content-schema/  # Zod course schema + sample Korean course
├── infrastructure/  # Docker Compose, seed script, deployment scripts
└── docs/
    ├── architecture/  # System diagrams and design documents
    └── decisions/     # Architecture Decision Records (ADRs)
```

The full product specification lives in [`vernora-description.md`](./vernora-description.md).

## Running locally

You need three things running: the database, the API, and the web app. Open a separate terminal for each of steps 2 and 3.

**0. One-time setup** (or after pulling new dependencies):

```bash
npm install
```

**1. Start the local database** (Postgres in Docker, port 5433):

```bash
docker compose -f infrastructure/compose.yaml up -d
```

**2. Start the API** (port 8080, needs `services/api/.env` with `SUPABASE_JWKS_URI`):

```bash
cd services/api
./gradlew bootRun
```

If it fails with "Port 8080 was already in use", an old API is still running:

```bash
lsof -i :8080        # find the PID
kill <PID>           # then run bootRun again
```

**3. Start the web app** (port 8081):

```bash
cd apps/learner
npx expo start --web
```

Then open http://localhost:8081.

### Seeding course content

After editing `packages/content-schema/samples/korean-course.json` (bump `version` first — published versions are immutable):

```bash
npm run seed
```

### Running tests

```bash
npm test --workspace=packages/content-schema   # content schema (Vitest)
cd services/api && ./gradlew test              # API (JUnit + Testcontainers, needs Docker)
```

### Deploying

See [`docs/deployment.md`](./docs/deployment.md). Short version:

1. Seed the new content into Supabase (same seed command with `DB_SSL=require` and the Supabase connection env vars).
2. Push to `main` — Render auto-deploys the API.
3. Deploy the web app: `./infrastructure/scripts/deploy-web.sh`

## Technology stack

| Area | Technology |
|---|---|
| Mobile | TypeScript, React Native (Expo), SQLite, TanStack Query |
| Backend | Java 21, Spring Boot, PostgreSQL, Flyway |
| Admin | Next.js, TypeScript, Tailwind CSS |
| Platform | Supabase (Postgres/Auth/Storage), Docker, GitHub Actions |
| Speech (later) | C++20, whisper.cpp |

## Status

In active development. Built: course catalog, lesson player with graded exercises, progress tracking, spaced-repetition reviews, concept mastery + recommendations, culture rewards, and saved phrases.

Deployed at [vernora.vercel.app](https://vernora.vercel.app) (API on Render, database and auth on Supabase). The API sleeps when idle, so the first load can take a couple of minutes. Progress and next steps are in the [roadmap](./vernora-description.md#30-development-roadmap).
