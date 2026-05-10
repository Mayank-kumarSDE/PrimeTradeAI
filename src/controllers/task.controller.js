const { StatusCodes } = require("http-status-codes");
const taskService = require("../services/task.service");

async function create(req, res, next) {
  try {
    const task = await taskService.createTask(req.user, req.body);

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Task created",
      data: { task }
    });
  } catch (error) {
    next(error);
  }
}

async function list(req, res, next) {
  try {
    const result = await taskService.listTasks(req.user, req.query);

    res.status(StatusCodes.OK).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.user, req.params.id);

    res.status(StatusCodes.OK).json({
      success: true,
      data: { task }
    });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const task = await taskService.updateTask(req.user, req.params.id, req.body);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Task updated",
      data: { task }
    });
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    await taskService.deleteTask(req.user, req.params.id);

    res.status(StatusCodes.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { create, getById, list, remove, update };
