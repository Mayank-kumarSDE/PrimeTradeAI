const { StatusCodes } = require("http-status-codes");
const { ApiError } = require("../utils/ApiError");
const taskRepository = require("../repositories/task.repository");

async function createTask(user, payload) {
  return taskRepository.createTask({
    ...payload,
    owner: user._id
  });
}

async function listTasks(user, query) {
  const filter = taskRepository.buildOwnershipFilter(user);

  if (query.status) {
    filter.status = query.status;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  const { items, total } = await taskRepository.findTasks(filter, {
    page: query.page,
    limit: query.limit
  });

  return {
    items,
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      pages: Math.ceil(total / query.limit)
    }
  };
}

async function getTaskById(user, id) {
  const task = await taskRepository.findTaskById(taskRepository.buildOwnershipFilter(user, id));

  if (!task) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Task not found");
  }

  return task;
}

async function updateTask(user, id, payload) {
  const task = await taskRepository.updateTaskById(
    taskRepository.buildOwnershipFilter(user, id),
    payload
  );

  if (!task) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Task not found");
  }

  return task;
}

async function deleteTask(user, id) {
  const task = await taskRepository.deleteTaskById(taskRepository.buildOwnershipFilter(user, id));

  if (!task) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Task not found");
  }
}

module.exports = {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask
};
