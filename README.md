# Three-tier task tracker

A small example application with a React frontend, Django REST API, and PostgreSQL database.

## Run with Docker Compose

Requirements: Docker and the Docker Compose plugin.

```sh
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). The frontend's Nginx server forwards `/api/` requests to Django. PostgreSQL data is kept in the `postgres_data` volume.

The API is also available directly at [http://localhost:8000/api/tasks/](http://localhost:8000/api/tasks/).

## Run locally

Start PostgreSQL and configure `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, and `POSTGRES_PORT` for the backend (the defaults are in `docker-compose.yml`). Then:

```sh
cd backend
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

In another terminal:

```sh
cd frontend
npm install
npm run dev
```

The Vite development server proxies `/api/` requests to Django at `http://localhost:8000`.

## API

- `GET /api/tasks/` — list tasks
- `POST /api/tasks/` — create a task (`{"title": "..."}`)
- `PATCH /api/tasks/{id}/` — update a task (for example, `{"completed": true}`)
- `DELETE /api/tasks/{id}/` — delete a task
