<<<<<<< HEAD
# Meridian Transit

A full-stack travel and fleet management system built with React, TypeScript, Django REST Framework, PostgreSQL, Redis and Celery.

## Features in this starter
- Operational dashboard with vehicle, trip and luggage summaries
- Vehicle registry and status management
- Trip scheduling, departure and arrival status updates
- Luggage registration, unique tag generation and status tracking
- Dispatch job log
- PostgreSQL persistence
- Celery worker and Redis broker configuration
- Docker Compose development environment

> This is a development MVP scaffold. Authentication, role-based permissions, GPS hardware integration, payment processing, SMS gateways and production deployment hardening are not included yet.

## Architecture
- `backend/`: Django REST API
- `frontend/`: React + TypeScript application
- PostgreSQL: persistent relational data
- Redis: Celery message broker
- Celery: asynchronous background jobs

## Run with Docker

1. Install Docker Desktop.
2. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

3. Start the services:

   ```bash
   docker compose up --build
   ```

4. Open:
   - Frontend: http://localhost:5173
   - API: http://localhost:8000/api/
   - Django admin: http://localhost:8000/admin/

5. Create an administrator account:

   ```bash
   docker compose exec backend python manage.py createsuperuser
   ```

## Run without Docker

### Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
python manage.py migrate --run-syncdb
python manage.py runserver
```

For a local non-Docker setup, configure PostgreSQL and Redis, then set the environment variables shown in `.env.example`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend expects the API at `http://localhost:8000/api`. Set `VITE_API_URL` if needed.

## Main API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | `/api/vehicles/` | List/create vehicles |
| GET/PATCH/DELETE | `/api/vehicles/{id}/` | Retrieve/update/delete vehicle |
| GET/POST | `/api/trips/` | List/create trips |
| GET/PATCH/DELETE | `/api/trips/{id}/` | Retrieve/update/delete trip |
| GET/POST | `/api/luggage/` | List/create luggage |
| GET/PATCH/DELETE | `/api/luggage/{id}/` | Retrieve/update/delete luggage |
| GET | `/api/dispatch-jobs/` | List background job records |
| GET | `/api/dashboard/` | Dashboard summary |

## Development notes
- The API currently uses open development permissions. Add authentication and role-based access before exposing it publicly.
- Do not commit `.env`, database passwords, private keys or production secrets.
- GPS tracking requires a vehicle device or an external location provider. The starter only stores optional last-known coordinates.
- Celery is configured with Redis. A periodic task example is included in `operations/tasks.py`.

## Suggested next milestones
1. Add JWT authentication and dispatcher/administrator roles.
2. Add passenger and ticket records.
3. Add GPS ingestion and a live map.
4. Add automated departure notifications.
5. Add automated tests and CI.
6. Deploy the API, worker, database and frontend securely.

## License
MIT
=======
meridian-transit-system
Full-stack Traveling Management System for live fleet road monitoring, departure &amp; arrival scheduling, passenger luggage capture, and async dispatch queues using React, PostgreSQL, and a Django + Celery + Redis backend reference.

 Meridian Transit (`meridian-transit-system`)

**Meridian Transit** is a full-stack Traveling & Fleet Management System designed for real-time road monitoring, departure and arrival timetable management, passenger luggage tracking, and asynchronous dispatch operations.

 Core Capabilities

- **Live Fleet & Road Monitor:** Track the exact number of vehicles currently on the road, fleet utilization, driver assignments, vehicle capacities, and operational status (`On Road`, `Loading`, `At Terminal`, `Maintenance`).
- **Departures & Arrivals Timetable:** Manage scheduled vs. actual departure and arrival times, boarding bays, route corridors, and trip progress with inline status transitions (`Scheduled` → `Boarding` → `On Road` → `Arrived`).
- **Luggage Capture & Manifest:** Capture passenger baggage (bag type, weight in kg, compartment, ticket reference) with auto-generated `BAG-XXXX` tag codes, step-by-step lifecycle tracking (`Checked In` → `Loaded` → `In Transit` → `Offloaded` → `Claimed`), and printable claim tags.
- **Asynchronous Dispatch Queue:** Track and trigger background operational tasks including fleet telemetry syncs, departure readiness checks, luggage manifest reconciliation, and ETA recalculations.
- **Role-Ready Authentication:** Secured API endpoints and dashboard access using Firebase Google Sign-In synced with PostgreSQL user records.

## Architecture

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Database:** PostgreSQL (`users`, `vehicles`, `trips`, `luggage_items`, `dispatch_jobs`)
- **Live Server Runtime:** Node.js / Express + Drizzle ORM + PostgreSQL-backed async dispatch queue
- Python / Celery Reference (`django_celery_reference/`): Ready-to-deploy Django, Django REST Framework, Celery, and Redis configuration mirroring the PostgreSQL schema and background dispatch tasks.
>>>>>>> 721e9739be4192bc61dd532055d79cac5b8462d0
