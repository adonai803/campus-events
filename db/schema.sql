DROP TABLE IF EXISTS registrations, events, users;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  role          VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('student','organizer')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE events (
  id           SERIAL PRIMARY KEY,
  organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        VARCHAR(150) NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  location     VARCHAR(150) NOT NULL,
  starts_at    TIMESTAMPTZ NOT NULL,
  capacity     INTEGER NOT NULL CHECK (capacity BETWEEN 1 AND 10000),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- join table: many students <-> many events
CREATE TABLE registrations (
  event_id   INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);

CREATE INDEX idx_events_starts_at    ON events (starts_at);
CREATE INDEX idx_events_organizer    ON events (organizer_id);
CREATE INDEX idx_registrations_user  ON registrations (user_id);
