const { User } = require("../models/user.model");

function findUserByEmail(email) {
  return User.findOne({ email });
}

function findUserById(id, projection = undefined) {
  return User.findById(id).select(projection);
}

function createUser(payload) {
  return User.create(payload);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById
};
