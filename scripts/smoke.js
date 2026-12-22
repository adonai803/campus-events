// End-to-end check of success and failure cases. Run after `npm run seed`, with the server running.
require('dotenv').config({ quiet: true });
const BASE = `http://localhost:${process.env.PORT || 3000}/api`;
const password = process.env.SEED_ORGANIZER_PASSWORD || 'Organizer123!';
let failed = 0;

async function check(label, expected, method, url, body, token) {
  const res = await fetch(BASE + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const ok = res.status === expected;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${res.status} ${label}`);
  return res.status === 204 ? null : res.json();
}

(async () => {
  const login = async (email) => (await check(`login ${email}`, 200, 'POST', '/auth/login', { email, password })).token;
  const org = await login('organizer@club.test');
  const org2 = await login('organizer2@club.test');
  const stamp = Date.now();
  const emails = [`a${stamp}@s.test`, `b${stamp}@s.test`];
  for (const email of emails) await check('register student', 201, 'POST', '/auth/register', { name: 'Student', email, password, role: 'organizer' });
  await check('duplicate email', 409, 'POST', '/auth/register', { name: 'Student', email: emails[0], password });
  await check('invalid input', 400, 'POST', '/auth/register', { email: 'x' });
  await check('broken JSON', 400, 'POST', '/auth/register', '{bad');
  await check('wrong password', 401, 'POST', '/auth/login', { email: emails[0], password: 'wrongpass1' });
  const [a, b] = [await login(emails[0]), await login(emails[1])];

  const event = { title: 'Demo Event', description: 'demo', location: 'Lab 2', startsAt: new Date(Date.now() + 864e5).toISOString(), capacity: 1 };
  await check('create without login', 401, 'POST', '/events', event);
  await check('student cannot create', 403, 'POST', '/events', event, a);
  await check('past date rejected', 400, 'POST', '/events', { ...event, startsAt: '2020-01-01T10:00:00Z' }, org);
  const { id } = await check('organizer creates', 201, 'POST', '/events', event, org);
  await check('list events', 200, 'GET', '/events?search=demo');
  await check('get one', 200, 'GET', `/events/${id}`);
  await check('bad id', 400, 'GET', '/events/abc');
  await check('unknown event', 404, 'GET', '/events/999999');
  await check('other organizer cannot edit', 403, 'PATCH', `/events/${id}`, { title: 'Hacked' }, org2);
  await check('owner edits', 200, 'PATCH', `/events/${id}`, { title: 'Demo Event v2' }, org);

  // two students race for one seat
  const race = await Promise.all([a, b].map((t) => fetch(`${BASE}/events/${id}/registrations`, { method: 'POST', headers: { Authorization: `Bearer ${t}` } })));
  const codes = race.map((r) => r.status).sort().join(',');
  if (codes !== '201,409') failed++;
  console.log(`${codes === '201,409' ? 'PASS' : 'FAIL'} ${codes} last seat goes to only one student`);
  const winner = race[0].status === 201 ? a : b;
  await check('register twice', 409, 'POST', `/events/${id}/registrations`, undefined, winner);
  await check('my registrations', 200, 'GET', '/me/registrations', undefined, winner);
  await check('owner sees attendees', 200, 'GET', `/events/${id}/registrations`, undefined, org);
  await check('other organizer cannot see attendees', 403, 'GET', `/events/${id}/registrations`, undefined, org2);
  await check('cancel', 204, 'DELETE', `/events/${id}/registrations/me`, undefined, winner);
  await check('cancel again', 404, 'DELETE', `/events/${id}/registrations/me`, undefined, winner);
  await check('delete event', 204, 'DELETE', `/events/${id}`, undefined, org);

  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
})();
