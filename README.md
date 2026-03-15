# DevTrack

DevTrack is a full-stack developer project and issue tracker. It lets users create projects, add tasks, track progress, and manage work across Todo, In Progress, and Done states.

## Tech Stack

### Frontend
- Next.js
- TypeScript
- Tailwind CSS

### Backend
- Node.js
- Express
- TypeScript

### Database
- Prisma ORM
- SQLite by default (easy local setup)

### Auth
- JWT Authentication

## Features

- User registration and login
- Create and manage projects
- Add project tasks
- Move tasks across statuses
- Track priorities
- Dashboard metrics
- Comments API support

## Project Structure

```text
devtrack/
  backend/
  frontend/
  docker-compose.yml
  README.md
```

## Run Locally

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

## Why I Built This

I built this project to demonstrate full-stack engineering skills across authentication, API design, relational database modeling, and dashboard-style user interfaces.
