# Task Tracker

A simple task tracker built for the Faculty Internship Program DevOps project.

- **frontend/** – HTML, CSS and JavaScript user interface
- **backend/** – Node.js REST API (no external packages, in-memory data, no database)

## Run locally

1. Start the backend (needs Node.js 18+):
   ```bash
   cd backend
   node server.js
   ```
   It runs on http://localhost:5000
2. Open `frontend/index.html` in your browser. The badge in the top-right should say **Backend connected**.

## Run with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost
- Backend: http://localhost:5000/api/health

In Docker, nginx serves the frontend and forwards `/api/...` requests to the backend container.

## API endpoints

| Method | Endpoint          | Description            |
|--------|-------------------|------------------------|
| GET    | /api/health       | Health check           |
| GET    | /api/tasks        | List all tasks         |
| POST   | /api/tasks        | Add a task `{ "title": "..." }` |
| PUT    | /api/tasks/:id    | Update `{ "title"?, "done"? }` |
| DELETE | /api/tasks/:id    | Delete a task          |

Data lives in memory, so it resets when the backend restarts.
