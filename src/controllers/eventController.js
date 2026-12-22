const service = require('../services/eventService');
const v = require('../utils/validate');
const { AppError } = require('../utils/errors');

const rules = {
  title: v.text(3, 150),
  description: v.text(0, 2000),
  location: v.text(2, 150),
  startsAt: v.futureDate,
  capacity: v.intRange(1, 10000),
};

function queryInt(value, fallback, min, max) {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new AppError(400, 'VALIDATION_ERROR', `limit must be 1-100 and offset 0 or more`);
  }
  return n;
}

exports.list = async (req, res) => {
  res.json(await service.list({
    search: String(req.query.search || '').slice(0, 100),
    limit: queryInt(req.query.limit, 20, 1, 100),
    offset: queryInt(req.query.offset, 0, 0, 100000),
  }));
};
exports.get = async (req, res) => res.json(await service.get(v.toId(req.params.id)));
exports.create = async (req, res) =>
  res.status(201).json(await service.create(req.user, v.validate(req.body, rules)));
exports.update = async (req, res) =>
  res.json(await service.update(req.user, v.toId(req.params.id), v.validate(req.body, rules, { partial: true })));
exports.remove = async (req, res) => {
  await service.remove(req.user, v.toId(req.params.id));
  res.status(204).end();
};
exports.register = async (req, res) =>
  res.status(201).json(await service.register(req.user, v.toId(req.params.id)));
exports.cancel = async (req, res) => {
  await service.cancel(req.user, v.toId(req.params.id));
  res.status(204).end();
};
exports.mine = async (req, res) => res.json(await service.mine(req.user));
exports.attendees = async (req, res) => res.json(await service.attendees(req.user, v.toId(req.params.id)));
