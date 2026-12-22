# Campus Events API

Students reserve seats at club events; organizers manage them. Express 5 and PostgreSQL.

## Requirements
Node.js 20 or newer, PostgreSQL 14 or newer.

## Setup
1. `npm install`
2. Create the database: `createdb -U postgres campus_events` (or `CREATE DATABASE campus_events;` in pgAdmin)
3. Copy `.env.example` to `.env`; set your PostgreSQL password in `DATABASE_URL` and change `JWT_SECRET`
4. `npm run seed` (erases and recreates the tables)
5. `npm start`

## Test
With the server running: `npm run smoke` (success and failure cases, including two students racing for the last seat).
For the demo, open `requests.http` with the VS Code "REST Client" extension, or copy the requests into Postman.

## Seeded organizers
`organizer@club.test` and `organizer2@club.test`, password from `SEED_ORGANIZER_PASSWORD`.

## Structure
`src/routes` → `controllers` (input) → `services` (rules) → `repositories` (SQL). Documents are in `docs/`, SQL in `db/`.
