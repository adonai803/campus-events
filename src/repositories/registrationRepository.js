const { pool } = require('../db');

exports.count = async (eventId, db) => {
  const { rows } = await db.query('SELECT COUNT(*)::int AS n FROM registrations WHERE event_id = $1', [eventId]);
  return rows[0].n;
};

exports.exists = async (eventId, userId, db) => {
  const { rowCount } = await db.query('SELECT 1 FROM registrations WHERE event_id = $1 AND user_id = $2', [eventId, userId]);
  return rowCount > 0;
};

exports.create = async (eventId, userId, db) => {
  const { rows } = await db.query(
    'INSERT INTO registrations (event_id, user_id) VALUES ($1,$2) RETURNING event_id, user_id, created_at',
    [eventId, userId]);
  return rows[0];
};

exports.remove = async (eventId, userId) => {
  const { rowCount } = await pool.query('DELETE FROM registrations WHERE event_id = $1 AND user_id = $2', [eventId, userId]);
  return rowCount > 0;
};

exports.listByUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT e.id AS event_id, e.title, e.location, e.starts_at, r.created_at AS registered_at
     FROM registrations r JOIN events e ON e.id = r.event_id
     WHERE r.user_id = $1 ORDER BY e.starts_at`, [userId]);
  return rows;
};

exports.listByEvent = async (eventId) => {
  const { rows } = await pool.query(
    `SELECT u.id AS user_id, u.name, u.email, r.created_at AS registered_at
     FROM registrations r JOIN users u ON u.id = r.user_id
     WHERE r.event_id = $1 ORDER BY r.created_at`, [eventId]);
  return rows;
};
