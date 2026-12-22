# API contract

Base URL: `http://localhost:3000/api`. JSON in and out. Protected routes need `Authorization: Bearer <token>`.

Error shape: `{ "error": { "code": "...", "message": "...", "details": {} } }` (`details` only on validation errors).

| Method and path | Who | Accepts | Success | Errors |
|---|---|---|---|---|
| POST /auth/register | Anyone | name (2-100), email, password (8-72) | 201 user | 400, 409 |
| POST /auth/login | Anyone | email, password | 200 token, user | 400, 401 |
| GET /events | Anyone | query: search, limit (1-100), offset | 200 upcoming events | 400 |
| GET /events/:id | Anyone | | 200 event | 400, 404 |
| POST /events | Organizer | title, description, location, startsAt, capacity | 201 event | 400, 401, 403 |
| PATCH /events/:id | Owner | any of the fields above | 200 event | 400, 401, 403, 404, 409 |
| DELETE /events/:id | Owner | | 204 | 400, 401, 403, 404 |
| POST /events/:id/registrations | Student | | 201 registration | 400, 401, 403, 404, 409 |
| DELETE /events/:id/registrations/me | Student | | 204 | 400, 401, 403, 404, 409 |
| GET /events/:id/registrations | Owner | | 200 attendees | 400, 401, 403, 404 |
| GET /me/registrations | Student | | 200 registrations | 401, 403 |

`startsAt` is a future ISO 8601 date-time with a time zone, such as `2027-01-15T18:00:00+02:00`. An event object has: id, organizer_id, title, description, location, starts_at, capacity, seats_left.
