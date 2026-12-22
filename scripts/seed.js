// Creates the tables, two organizers and two sample events. WARNING: erases existing data.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('../src/db');

(async () => {
  await pool.query(fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8'));
  const hash = await bcrypt.hash(process.env.SEED_ORGANIZER_PASSWORD || 'Organizer123!', 10);
  for (const [name, email] of [['Club Organizer', 'organizer@club.test'], ['Second Organizer', 'organizer2@club.test']]) {
    await pool.query("INSERT INTO users (name,email,password_hash,role) VALUES ($1,$2,$3,'organizer')", [name, email, hash]);
  }
  await pool.query(`INSERT INTO events (organizer_id,title,location,starts_at,capacity) VALUES
    (1,'Git Workshop','Lab 1', now() + interval '7 days', 30),
    (1,'React Basics','Hall B', now() + interval '14 days', 1)`);
  console.log('Database ready');
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
