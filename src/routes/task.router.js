const express = require("express");
const taskController = require("../controllers/task.controller");
const { authenticate } = require("../middleware/authenticate");
const { authorize } = require("../middleware/authorize");
const { validate } = require("../middleware/validate");
const {
  createTaskSchema,
  listTasksSchema,
  taskIdSchema,
  updateTaskSchema
} = require("../validations/task.validation");

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /api/v1/tasks:
 *   post:
 *     summary: Create a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [todo, in_progress, done]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *     responses:
 *       201:
 *         description: Task created
 */
router.post("/", validate(createTaskSchema), taskController.create);

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: List tasks. Admins can see every task; users see only their own.
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Paginated task list
 */
router.get("/", validate(listTasksSchema), taskController.list);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get a task by id
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task details
 */
router.get("/:id", validate(taskIdSchema), taskController.getById);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   patch:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Task updated
 */
router.patch("/:id", validate(updateTaskSchema), taskController.update);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   delete:
 *     summary: Delete a task. Admin role required.
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Task deleted
 */
router.delete("/:id", authorize("admin"), validate(taskIdSchema), taskController.remove);

module.exports = router;
