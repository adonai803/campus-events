const { transaction } = require('../db');
const events = require('../repositories/eventRepository');
const registrations = require('../repositories/registrationRepository');
const { AppError } = require('../utils/errors');

const missing = () => new AppError(404, 'NOT_FOUND', 'Event not found');

function assertOwner(event, user) {
  if (!event) throw missing();
  if (event.organizer_id !== user.id) throw new AppError(403, 'FORBIDDEN', 'You do not own this event');
}

exports.list = (filters) => events.list(filters);

exports.get = async (id) => {
  const event = await events.findById(id);
  if (!event) throw missing();
  return event;
};

exports.create = async (user, data) => events.findById(await events.create(user.id, data));

exports.update = (user, id, data) => transaction(async (db) => {
  assertOwner(await events.lock(id, db), user);
  if (data.capacity !== undefined && data.capacity < await registrations.count(id, db)) {
    throw new AppError(409, 'CAPACITY_TOO_LOW', 'Capacity is below the current number of registrations');
  }
  await events.update(id, data, db);
  return events.findById(id, db);
});

exports.remove = async (user, id) => {
  assertOwner(await events.findById(id), user);
  await events.remove(id);
};

exports.register = (user, eventId) => transaction(async (db) => {
  const event = await events.lock(eventId, db);
  if (!event) throw missing();
  if (event.starts_at <= new Date()) throw new AppError(409, 'EVENT_STARTED', 'Event already started');
  if (await registrations.exists(eventId, user.id, db)) {
    throw new AppError(409, 'ALREADY_REGISTERED', 'You are already registered');
  }
  if (await registrations.count(eventId, db) >= event.capacity) {
    throw new AppError(409, 'EVENT_FULL', 'No seats left');
  }
  return registrations.create(eventId, user.id, db);
});

exports.cancel = async (user, eventId) => {
  const event = await exports.get(eventId);
  if (event.starts_at <= new Date()) throw new AppError(409, 'EVENT_STARTED', 'Event already started');
  if (!(await registrations.remove(eventId, user.id))) {
    throw new AppError(404, 'NOT_FOUND', 'You are not registered for this event');
  }
};

exports.mine = (user) => registrations.listByUser(user.id);

exports.attendees = async (user, eventId) => {
  assertOwner(await events.findById(eventId), user);
  return registrations.listByEvent(eventId);
};
