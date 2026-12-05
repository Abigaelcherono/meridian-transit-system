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
