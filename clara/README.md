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

## OpenAI Setup

Clara's first AI-backed agent is the Jobs Agent. It uses the official OpenAI SDK and structured JSON outputs.

Add your API key to `backend/.env`:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

The backend API still starts when `OPENAI_API_KEY` is empty. Jobs Agent runs fall back to rule-based scoring and record the reason in `AgentRun.metrics`.

## How Clara AI Agents Work

- Jobs Agent reads job details, user skills, Clara memory, and recent application context.
- Jobs Agent returns validated structured JSON only.
- Clara Supervisor policy normalizes every recommended action before it is stored.
- High-risk external actions cannot execute without approval.
- The AI never writes directly to the database. Workers and services validate AI output with zod, enforce Clara policy, and then write controlled records.

Current policy foundation:

- `send_email`, `apply_to_job`, and `message_recruiter` are high risk and always require approval.
- `create_application` is medium risk and requires approval.
- `notify_user` is low risk and does not require approval.
- `update_application_status` is low risk unless the status is `offer`, `accepted`, or `withdrawn`.

## API Endpoints

- `GET /health`
- `GET /api/users`
- `GET /api/emails`
- `GET /api/jobs`
- `GET /api/applications`
- `GET /api/notifications`
- `GET /api/agent-actions`
- `POST /api/jobs/manual`
- `POST /api/jobs/:id/analyze`
- `POST /api/agent-actions/:id/approve`
- `POST /api/agent-actions/:id/reject`

## Manual AI Test Flow

1. Create a manual job:

```bash
curl -X POST http://localhost:4000/api/jobs/manual \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Backend Engineer - Payments\",\"companyName\":\"Example Fintech\",\"location\":\"Remote\",\"workplaceType\":\"remote\",\"employmentType\":\"full-time\",\"description\":\"Build payment APIs and ISO8583 integrations using Node.js and C++.\",\"requirements\":\"Node.js, C++, Redis, TCP/IP, payment systems\",\"responsibilities\":\"Design APIs, debug transaction flows, support integrations\",\"skills\":[\"Node.js\",\"C++\",\"Redis\",\"ISO8583\",\"Payment Switching\"]}"
```

2. Analyze the job:

```bash
curl -X POST http://localhost:4000/api/jobs/JOB_ID/analyze
```

3. Check the fit score and AI payload:

```bash
curl http://localhost:4000/api/jobs
```

4. Check notifications:

```bash
curl http://localhost:4000/api/notifications
```

5. Check pending Clara actions:

```bash
curl http://localhost:4000/api/agent-actions
```

## Gmail Integration

Gmail OAuth is intentionally not implemented yet. TODOs are left in the backend email module and worker for:

- OAuth connection flow
- Gmail sync
- message/thread import
- AI classification of imported messages

## Notes

The backend is organized by modules, but it deploys as one service. The worker process uses the same codebase and database, which keeps the first local version fast to iterate on without introducing microservice complexity.
