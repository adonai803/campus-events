const { AppError } = require('./errors');

// Each rule returns an error message, or nothing when the value is fine.
const text = (min, max) => (v) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max
    ? undefined : `must be text of ${min}-${max} characters`;
const email = (v) =>
  typeof v === 'string' && v.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    ? undefined : 'must be a valid email';
const password = (v) =>
  typeof v === 'string' && v.length >= 8 && Buffer.byteLength(v) <= 72
    ? undefined : 'must be 8-72 characters';
const futureDate = (v) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(v) && Date.parse(v) > Date.now()
    ? undefined : 'must be a future ISO 8601 date-time with a time zone';
const intRange = (min, max) => (v) =>
  Number.isInteger(v) && v >= min && v <= max ? undefined : `must be a whole number from ${min} to ${max}`;

function validate(body, rules, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'A JSON object body is required');
  }
  const details = {};
  const clean = {};
  for (const [field, rule] of Object.entries(rules)) {
    if (body[field] === undefined && partial) continue;
    const problem = rule(body[field]);
    if (problem) details[field] = problem;
    else clean[field] = typeof body[field] === 'string' && field !== 'password' ? body[field].trim() : body[field];
  }
  if (Object.keys(details).length) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid input', details);
  if (partial && !Object.keys(clean).length) throw new AppError(400, 'VALIDATION_ERROR', 'Nothing to update');
  return clean;
}

function toId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || id < 1 || id > 2147483647) {
    throw new AppError(400, 'VALIDATION_ERROR', 'id must be a positive whole number');
  }
  return id;
}

module.exports = { validate, toId, text, email, password, futureDate, intRange };
