const { pool } = require('../db');

const SELECT = `
  SELECT e.id, e.organizer_id, e.title, e.description, e.location, e.starts_at, e.capacity,
         (e.capacity - COUNT(r.user_id))::int AS seats_left
  FROM events e LEFT JOIN registrations r ON r.event_id = e.id`;

exports.list = async ({ search, limit, offset }) => {
  const { rows } = await pool.query(
    `${SELECT}
     WHERE e.starts_at > now() AND ($1::text = '' OR strpos(lower(e.title), lower($1)) > 0)
     GROUP BY e.id ORDER BY e.starts_at, e.id LIMIT $2 OFFSET $3`,
    [search, limit, offset]);
  return rows;
};

exports.findById = async (id, db = pool) => {
  const { rows } = await db.query(`${SELECT} WHERE e.id = $1 GROUP BY e.id`, [id]);
  return rows[0];
};

// Locks the event row until the transaction ends, so two requests cannot take the last seat.
exports.lock = async (id, db) => {
  const { rows } = await db.query('SELECT * FROM events WHERE id = $1 FOR UPDATE', [id]);
  return rows[0];
};

exports.create = async (organizerId, e) => {
  const { rows } = await pool.query(
    `INSERT INTO events (organizer_id, title, description, location, starts_at, capacity)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [organizerId, e.title, e.description, e.location, e.startsAt, e.capacity]);
  return rows[0].id;
};

exports.update = async (id, e, db) => {
  await db.query(
    `UPDATE events SET title = COALESCE($2,title), description = COALESCE($3,description),
       location = COALESCE($4,location), starts_at = COALESCE($5,starts_at), capacity = COALESCE($6,capacity)
     WHERE id = $1`,
    [id, e.title, e.description, e.location, e.startsAt, e.capacity]);
};

exports.remove = (id) => pool.query('DELETE FROM events WHERE id = $1', [id]);
