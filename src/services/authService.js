const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const users = require('../repositories/userRepository');
const { AppError } = require('../utils/errors');

exports.register = async ({ name, email, password }) => {
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    return await users.create({ name, email: email.toLowerCase(), passwordHash });
  } catch (err) {
    if (err.code === '23505') throw new AppError(409, 'EMAIL_TAKEN', 'Email is already registered');
    throw err;
  }
};

exports.login = async ({ email, password }) => {
  const user = await users.findByEmail(email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(401, 'BAD_CREDENTIALS', 'Wrong email or password');
  }
  const token = jwt.sign({ role: user.role }, config.jwtSecret, { subject: String(user.id), expiresIn: '2h' });
  return { token, user: { id: user.id, name: user.name, role: user.role } };
};
