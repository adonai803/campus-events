const { pool } = require('../db');

exports.create = async ({ name, email, passwordHash }) => {
  const { rows } = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email, role',
    [name, email, passwordHash]);
  return rows[0];
};

exports.findByEmail = async (email) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0];
};
