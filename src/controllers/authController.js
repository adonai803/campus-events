const service = require('../services/authService');
const v = require('../utils/validate');

exports.register = async (req, res) => {
  const data = v.validate(req.body, { name: v.text(2, 100), email: v.email, password: v.password });
  res.status(201).json(await service.register(data));
};

exports.login = async (req, res) => {
  const data = v.validate(req.body, { email: v.email, password: v.password });
  res.json(await service.login(data));
};
