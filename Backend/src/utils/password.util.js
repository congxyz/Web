const bcrypt = require('bcryptjs');
const env = require('../config/env');

async function hashPassword(plainPassword) {
  const salt = await bcrypt.genSalt(env.bcrypt.saltRounds);
  return bcrypt.hash(String(plainPassword), salt);
}

async function comparePassword(plainPassword, passwordHash) {
  if (!plainPassword || !passwordHash) return false;
  return bcrypt.compare(String(plainPassword), String(passwordHash));
}

module.exports = {
  hashPassword,
  comparePassword
};
