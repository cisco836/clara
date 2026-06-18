# Clara

Clara is a personal AI agent platform for career and job-hunting workflows. This initial version is a modular monolith with a Node.js/TypeScript backend, PostgreSQL through Prisma, Redis/BullMQ workers, and a Next.js dashboard.

Clara may classify emails, update internal statuses, create summaries, and generate notifications automatically. Clara must ask for explicit approval before sending emails, messaging recruiters, or applying to jobs.

## Project Structure

```text
clara/
  backend/
  frontend/
  docker-compose.yml
  README.md
```

## Requirements

- Node.js 20+
- npm
- Docker Desktop

## Local Setup

Start PostgreSQL and Redis:

```bash
docker compose up -d
```

Install all npm workspace dependencies from the repository root:

```bash
npm install
```

Prepare the backend:

```bash
cd backend
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

Run the backend API:

```bash
npm run dev
```

You can also use the root npm workspace scripts after installing dependencies:

```bash
npm run dev:backend
npm run dev:workers
npm run dev:frontend
```

Run workers in a second terminal:

```bash
cd backend
npm run workers:dev
```

Install and run the frontend:

```bash
cd frontend
cp .env.example .env.local
npm run dev
```

Open:

- Backend health: http://localhost:4000/health
- Frontend: http://localhost:3000/dashboard

## API Endpoints

- `GET /health`
- `GET /api/users`
- `GET /api/emails`
- `GET /api/jobs`
- `GET /api/applications`
- `GET /api/notifications`
- `GET /api/agent-actions`
- `POST /api/jobs/manual`
- `POST /api/agent-actions/:id/approve`
- `POST /api/agent-actions/:id/reject`

## Gmail Integration

Gmail OAuth is intentionally not implemented yet. TODOs are left in the backend email module and worker for:

- OAuth connection flow
- Gmail sync
- message/thread import
- AI classification of imported messages

## Notes

The backend is organized by modules, but it deploys as one service. The worker process uses the same codebase and database, which keeps the first local version fast to iterate on without introducing microservice complexity.
