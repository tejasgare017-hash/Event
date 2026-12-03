# CampusConnect frontend

React + Vite frontend for the FastAPI backend in `backendd/backend`.

## Run locally

1. Install Node.js (18 or newer).
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env` if you need a non-default backend URL or student ID.
4. Start the backend from `backendd/backend` with `uvicorn app.main:app --reload`.
5. Start this frontend with `npm run dev` and open the URL Vite prints (normally `http://localhost:5173`).

The frontend calls `/api/events`, `/api/events/{event_id}`, `/api/registrations`, and `/api/me/registrations`. The backend supplies its seeded student identity by default; `VITE_USER_ID` can override it for local testing.
