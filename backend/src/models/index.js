const sequelize = require('../config/database');
const User = require('./User');
const Password = require('./Password');

const db = {
  sequelize,
  User,
  Password
};

// Associações
if (User.associate) User.associate(db);
if (Password.associate) Password.associate(db);

module.exports = db;
