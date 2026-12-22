-- Queries the API relies on ($1, $2... are parameters)

-- ===== userRepository =====

-- create
INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email, role;

-- findByEmail
SELECT * FROM users WHERE email = $1;

-- ===== eventRepository =====

-- list
SELECT e.id, e.organizer_id, e.title, e.description, e.location, e.starts_at, e.capacity,
         (e.capacity - COUNT(r.user_id))::int AS seats_left
  FROM events e LEFT JOIN registrations r ON r.event_id = e.id
     WHERE e.starts_at > now() AND ($1::text = '' OR strpos(lower(e.title), lower($1)) > 0)
     GROUP BY e.id ORDER BY e.starts_at, e.id LIMIT $2 OFFSET $3;

-- findById
SELECT e.id, e.organizer_id, e.title, e.description, e.location, e.starts_at, e.capacity,
         (e.capacity - COUNT(r.user_id))::int AS seats_left
  FROM events e LEFT JOIN registrations r ON r.event_id = e.id WHERE e.id = $1 GROUP BY e.id;

-- lock
SELECT * FROM events WHERE id = $1 FOR UPDATE;

-- create
INSERT INTO events (organizer_id, title, description, location, starts_at, capacity)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING id;

-- update
UPDATE events SET title = COALESCE($2,title), description = COALESCE($3,description),
       location = COALESCE($4,location), starts_at = COALESCE($5,starts_at), capacity = COALESCE($6,capacity)
     WHERE id = $1;

-- remove
DELETE FROM events WHERE id = $1;

-- ===== registrationRepository =====

-- count
SELECT COUNT(*)::int AS n FROM registrations WHERE event_id = $1;

-- exists
SELECT 1 FROM registrations WHERE event_id = $1 AND user_id = $2;

-- create
INSERT INTO registrations (event_id, user_id) VALUES ($1,$2) RETURNING event_id, user_id, created_at;

-- remove
DELETE FROM registrations WHERE event_id = $1 AND user_id = $2;

-- listByUser
SELECT e.id AS event_id, e.title, e.location, e.starts_at, r.created_at AS registered_at
     FROM registrations r JOIN events e ON e.id = r.event_id
     WHERE r.user_id = $1 ORDER BY e.starts_at;

-- listByEvent
SELECT u.id AS user_id, u.name, u.email, r.created_at AS registered_at
     FROM registrations r JOIN users u ON u.id = r.user_id
     WHERE r.event_id = $1 ORDER BY r.created_at;
