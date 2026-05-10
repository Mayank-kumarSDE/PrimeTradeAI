const { Task } = require("../models/task.model");

function buildOwnershipFilter(user, id = undefined) {
  const filter = {};

  if (id) {
    filter._id = id;
  }

  if (user.role !== "admin") {
    filter.owner = user._id;
  }

  return filter;
}

function createTask(payload) {
  return Task.create(payload);
}

async function findTasks(filter, pagination) {
  const skip = (pagination.page - 1) * pagination.limit;

  const [items, total] = await Promise.all([
    Task.find(filter)
      .populate("owner", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pagination.limit),
    Task.countDocuments(filter)
  ]);

  return { items, total };
}

function findTaskById(filter) {
  return Task.findOne(filter).populate("owner", "name email role");
}

function updateTaskById(filter, payload) {
  return Task.findOneAndUpdate(filter, payload, {
    new: true,
    runValidators: true
  }).populate("owner", "name email role");
}

function deleteTaskById(filter) {
  return Task.findOneAndDelete(filter);
}

module.exports = {
  buildOwnershipFilter,
  createTask,
  deleteTaskById,
  findTaskById,
  findTasks,
  updateTaskById
};
