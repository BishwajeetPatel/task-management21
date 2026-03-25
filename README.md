# TaskFlow — Full Stack Task Management System

A production-grade task management system built with **FastAPI**, **React + TypeScript**, and **PostgreSQL**. Features JWT authentication, real-time analytics, task history tracking, and a responsive dashboard.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
  - [Without Docker](#without-docker-local)
  - [With Docker](#with-docker)
- [Environment Variables](#environment-variables)
- [Database Migration Steps](#database-migration-steps)
- [JWT Implementation](#jwt-implementation)
- [Analytics Logic](#analytics-logic)
- [Productivity Score Formula](#productivity-score-formula)
- [API Documentation](#api-documentation)
- [ER Diagram](#er-diagram)
- [Seed Data](#seed-data)

---

## Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Backend    | FastAPI, SQLAlchemy, Alembic, Pydantic v2     |
| Auth       | python-jose (JWT), passlib (bcrypt)           |
| Database   | PostgreSQL 16                                 |
| Frontend   | React 18, TypeScript, Vite                    |
| State      | Zustand                                       |
| Forms      | React Hook Form                               |
| Charts     | Recharts                                      |
| Styling    | Tailwind CSS                                  |
| HTTP       | Axios (with interceptors for token refresh)   |
| Container  | Docker + Docker Compose                       |

---

## Project Structure

```
task-management/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       └── endpoints/
│   │   │           ├── auth.py          # Login, register, refresh, /me
│   │   │           ├── tasks.py         # Full CRUD + complete/archive/history
│   │   │           └── analytics.py     # Analytics + feedback endpoints
│   │   ├── models/
│   │   │   ├── user.py                  # User SQLAlchemy model
│   │   │   ├── task.py                  # Task model with enums
│   │   │   └── task_history.py          # TaskHistory + Feedback models
│   │   ├── schemas/
│   │   │   ├── user_schema.py           # Pydantic request/response schemas
│   │   │   ├── task_schema.py           # Task + feedback schemas
│   │   │   └── analytics_schema.py      # Analytics response schema
│   │   ├── services/
│   │   │   ├── auth_service.py          # Register, login, refresh business logic
│   │   │   ├── task_service.py          # Task CRUD business logic
│   │   │   └── analytics_service.py     # Analytics calculation logic
│   │   ├── repositories/
│   │   │   ├── user_repository.py       # User DB queries
│   │   │   ├── task_repository.py       # Task DB queries + history creation
│   │   │   └── feedback_repository.py   # Feedback DB queries
│   │   ├── core/
│   │   │   ├── database.py              # SQLAlchemy engine + session + Base
│   │   │   └── security.py             # JWT creation, verification, get_current_user
│   │   ├── config/
│   │   │   └── settings.py             # Pydantic Settings from .env
│   │   └── main.py                     # FastAPI app + CORS + routers
│   ├── migrations/
│   │   ├── versions/
│   │   │   └── 0001_initial.py         # Initial DB migration
│   │   └── env.py                      # Alembic env config
│   ├── seed.py                         # Optional seed data script
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── Dockerfile
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── auth/
    │   │   │   └── ProtectedRoute.tsx   # Redirects unauthenticated users
    │   │   ├── layout/
    │   │   │   ├── Sidebar.tsx          # Navigation sidebar
    │   │   │   └── AppLayout.tsx        # Wraps protected pages
    │   │   ├── tasks/
    │   │   │   ├── TaskCard.tsx         # Individual task with actions
    │   │   │   ├── TaskFormModal.tsx    # Create/edit task modal
    │   │   │   ├── TaskFiltersBar.tsx   # Priority/status/date filters
    │   │   │   └── Pagination.tsx       # Page navigation
    │   │   └── ui/
    │   │       └── index.tsx            # Spinner, Modal, Badge, StatCard, etc.
    │   ├── pages/
    │   │   ├── LoginPage.tsx
    │   │   ├── RegisterPage.tsx
    │   │   ├── DashboardPage.tsx        # Overview + recent tasks
    │   │   ├── TasksPage.tsx            # Full task management view
    │   │   └── AnalyticsPage.tsx        # Charts and productivity metrics
    │   ├── services/
    │   │   ├── api.ts                   # Axios instance + refresh interceptor
    │   │   ├── authService.ts           # Auth API calls
    │   │   ├── taskService.ts           # Task API calls
    │   │   └── analyticsService.ts      # Analytics API calls
    │   ├── store/
    │   │   ├── authStore.ts             # Zustand auth state
    │   │   └── taskStore.ts             # Zustand task state + filters
    │   ├── types/
    │   │   └── index.ts                 # TypeScript interfaces
    │   ├── App.tsx                      # Router setup
    │   └── main.tsx                     # React entry point
    ├── Dockerfile
    ├── nginx.conf
    ├── vite.config.ts
    └── .env.example
```

---

## Setup Instructions

### Without Docker (Local)

#### Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL 16 running locally

#### Backend

```bash
cd backend

# Copy and configure environment
cp .env.example .env
# Edit .env with your database credentials and a strong SECRET_KEY

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# (Optional) Seed demo data
python seed.py

# Start the server
python main.py
# API running at http://localhost:8000
# Swagger docs at http://localhost:8000/docs
```

#### Frontend

```bash
cd frontend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start dev server
npm run dev
# App running at http://localhost:5173
```

---

### With Docker

```bash
# From the project root
cp backend/.env.example backend/.env
# Edit backend/.env — set SECRET_KEY to a strong random string

docker-compose up --build
```

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:5173       |
| Backend  | http://localhost:8000       |
| API Docs | http://localhost:8000/docs  |

To seed demo data inside Docker:

```bash
docker-compose exec backend python seed.py
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable                      | Description                                      | Default     |
|-------------------------------|--------------------------------------------------|-------------|
| `DATABASE_URL`                | PostgreSQL connection string                     | required    |
| `SECRET_KEY`                  | Secret for signing JWTs (min 32 chars)           | required    |
| `ALGORITHM`                   | JWT algorithm                                    | `HS256`     |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime in minutes                 | `15`        |
| `REFRESH_TOKEN_EXPIRE_DAYS`   | Refresh token lifetime in days                   | `7`         |
| `ENVIRONMENT`                 | `development` or `production`                    | `development`|

Example `DATABASE_URL`:

```
postgresql://postgres:password@localhost:5432/taskmanager
```

---

## Database Migration Steps

```bash
# Apply all pending migrations
alembic upgrade head

# Rollback last migration
alembic downgrade -1

# Rollback all migrations
alembic downgrade base

# Create a new migration after model changes
alembic revision --autogenerate -m "describe your change"
```

---

## JWT Implementation

### Flow

```
1. User calls POST /api/v1/auth/login with email + password
2. Backend verifies password against bcrypt hash
3. Backend issues two tokens:
   - access_token  → short-lived (15 min), signed HS256 JWT, type="access"
   - refresh_token → long-lived (7 days), signed HS256 JWT, type="refresh"
4. Frontend stores both tokens in localStorage
5. Axios request interceptor attaches access_token as "Authorization: Bearer <token>"
6. When a request returns 401:
   a. Axios response interceptor catches it
   b. Calls POST /api/v1/auth/refresh with the refresh_token
   c. Receives new access_token + refresh_token (rotation)
   d. Retries the original failed request
   e. If refresh also fails → clears storage and redirects to /login
7. Concurrent requests during refresh are queued and replayed after new token arrives
```

### Token Payload Structure

```json
{
  "sub": "42",
  "type": "access",
  "exp": 1720000000
}
```

- `sub` — user ID as string
- `type` — `"access"` or `"refresh"` to prevent token type confusion
- `exp` — Unix timestamp expiry (set by `python-jose` automatically)

### Security Decisions

- Passwords hashed with **bcrypt** (cost factor 12) via `passlib`
- Access tokens are **short-lived** (15 min) to limit exposure
- Refresh tokens are **rotated** on every use — old refresh token is invalidated
- Token type is validated on every protected route to prevent using a refresh token as access token
- All protected routes require `HTTPBearer` scheme — token is extracted and decoded before any business logic runs

---

## Analytics Logic

All analytics are calculated server-side in `AnalyticsService` using the authenticated user's task data.

| Metric                      | Calculation                                                                                   |
|-----------------------------|-----------------------------------------------------------------------------------------------|
| `total_tasks`               | Count of all tasks belonging to the user                                                     |
| `completed_tasks`           | Count of tasks with status = Completed                                                       |
| `completion_percentage`     | `(completed / total) * 100`, rounded to 2 decimal places                                    |
| `tasks_completed_per_day`   | Group TaskHistory records with `action_type=completed` by `YYYY-MM-DD`                      |
| `tasks_completed_per_week`  | Group by ISO week `YYYY-WNN`                                                                 |
| `tasks_completed_per_month` | Group by `YYYY-MM`                                                                           |
| `most_productive_day`       | Day of week (Monday–Sunday) with the most completions across all TaskHistory records         |
| `average_completion_time`   | For each completed task: `(completion_timestamp - task.created_at)` in hours, then averaged |
| `priority_distribution`     | Count of tasks per priority level (Low / Medium / High)                                      |

---

## Productivity Score Formula

The productivity score is a composite metric out of **100 points**, split across four dimensions:

### Components

| Component             | Max Points | Calculation                                                                 |
|-----------------------|-----------|-----------------------------------------------------------------------------|
| Completion Score      | 40        | `(completion_percentage / 100) * 40`                                       |
| Speed Score           | 25        | 25 if avg < 24h · 18 if < 72h · 10 if < 168h · 5 otherwise               |
| On-Time Score         | 20        | `(tasks_completed_on_or_before_due_date / total_completed) * 20`           |
| High-Priority Score   | 15        | `(high_priority_completed / total_high_priority) * 15`                     |

**Total = sum of all four components, capped at 100**

### Rationale

- **Completion (40%)** — The primary driver. Simply doing tasks is the most important signal.
- **Speed (25%)** — Faster completion indicates focus and efficiency, not just task volume.
- **On-Time (20%)** — Respecting deadlines reflects planning and reliability.
- **High-Priority (15%)** — Finishing high-priority tasks first reflects prioritization skill.

### Example

A user with 80% completion rate, average completion of 30 hours, 70% on-time rate, and 100% high-priority completion would score:

```
completion_score  = (80/100) * 40 = 32.0
speed_score       = 18.0  (30h is between 24h and 72h)
on_time_score     = 0.70 * 20 = 14.0
high_priority     = 1.00 * 15 = 15.0
total             = 79.0 / 100
```

---

## API Documentation

Interactive Swagger UI is available at **http://localhost:8000/docs** when the backend is running.

### Endpoints Summary

#### Auth

| Method | Endpoint                    | Description             | Auth Required |
|--------|-----------------------------|-------------------------|---------------|
| POST   | `/api/v1/auth/register`     | Register new user       | No            |
| POST   | `/api/v1/auth/login`        | Login and get tokens    | No            |
| POST   | `/api/v1/auth/refresh`      | Refresh access token    | No            |
| GET    | `/api/v1/auth/me`           | Get current user        | Yes           |

#### Tasks

| Method | Endpoint                            | Description                     | Auth Required |
|--------|-------------------------------------|---------------------------------|---------------|
| GET    | `/api/v1/tasks`                     | List tasks (paginated, filtered)| Yes           |
| POST   | `/api/v1/tasks`                     | Create a task                   | Yes           |
| GET    | `/api/v1/tasks/{id}`                | Get task by ID                  | Yes           |
| PUT    | `/api/v1/tasks/{id}`                | Update task                     | Yes           |
| DELETE | `/api/v1/tasks/{id}`                | Delete task                     | Yes           |
| PATCH  | `/api/v1/tasks/{id}/complete`       | Mark task as completed          | Yes           |
| PATCH  | `/api/v1/tasks/{id}/archive`        | Archive task                    | Yes           |
| GET    | `/api/v1/tasks/{id}/history`        | Get task change history         | Yes           |

#### Analytics & Feedback

| Method | Endpoint               | Description               | Auth Required |
|--------|------------------------|---------------------------|---------------|
| GET    | `/api/v1/analytics`    | Get all analytics data    | Yes           |
| POST   | `/api/v1/feedback`     | Submit feedback           | Yes           |
| GET    | `/api/v1/feedback`     | List user feedback        | Yes           |

#### Query Parameters for `GET /api/v1/tasks`

| Parameter       | Type     | Description                        |
|-----------------|----------|------------------------------------|
| `priority`      | string   | Filter by Low / Medium / High      |
| `status`        | string   | Filter by Pending / Completed / Archived |
| `due_date_from` | datetime | Filter tasks due after this date   |
| `due_date_to`   | datetime | Filter tasks due before this date  |
| `page`          | integer  | Page number (default: 1)           |
| `page_size`     | integer  | Items per page (default: 10, max: 100) |

---

## ER Diagram

```
┌─────────────────────────┐
│          users          │
├─────────────────────────┤
│ id           PK INT     │
│ name         VARCHAR    │
│ email        VARCHAR UK │
│ password     VARCHAR    │
│ created_at   DATETIME   │
└────────────┬────────────┘
             │ 1
             │
             │ N
┌────────────▼────────────┐         ┌──────────────────────────┐
│          tasks          │         │       task_history        │
├─────────────────────────┤         ├──────────────────────────┤
│ id           PK INT     │◄────────│ id           PK INT      │
│ user_id      FK → users │    1:N  │ task_id      FK → tasks  │
│ title        VARCHAR    │         │ action_type  ENUM        │
│ description  TEXT       │         │ previous_state JSON      │
│ priority     ENUM       │         │ timestamp    DATETIME    │
│ status       ENUM       │         └──────────────────────────┘
│ due_date     DATETIME   │
│ created_at   DATETIME   │         ┌──────────────────────────┐
│ updated_at   DATETIME   │         │        feedbacks         │
└─────────────────────────┘         ├──────────────────────────┤
             │                      │ id           PK INT      │
             │ 1:N (nullable)       │ user_id      FK → users  │
             └──────────────────────│ task_id      FK → tasks? │
                                    │ comment      TEXT        │
                                    │ rating       INT (1–5)   │
                                    │ created_at   DATETIME    │
                                    └──────────────────────────┘
```

### Relationships

- **User → Tasks**: One-to-many. Each task belongs to exactly one user. Cascade delete on user removal.
- **Task → TaskHistory**: One-to-many. Every mutation (create, update, complete, archive, delete) appends a history record. Cascade delete.
- **User → Feedbacks**: One-to-many. A user can submit multiple feedback entries.
- **Task → Feedbacks**: One-to-many (optional). Feedback may optionally reference a task. Uses `SET NULL` on task deletion.

### Indexing Decisions

- `users.email` — unique index for fast login lookup
- `tasks.user_id` — index for all task list queries (always filtered by user)
- `task_history.task_id` — index for history lookups by task
- `feedbacks.user_id`, `feedbacks.task_id` — indexes for feedback queries

---

## Seed Data

Run the seed script to populate the database with a demo user and 14 sample tasks:

```bash
# Local
python seed.py

# Docker
docker-compose exec backend python seed.py
```

**Demo credentials:**

```
Email:    demo@taskflow.com
Password: password123
```

The seed creates tasks spread across the last 30 days with varied priorities, statuses, and realistic completion timestamps to populate the analytics dashboard immediately.
#   t a s k - m a n a g e m e n t 2 1  
 