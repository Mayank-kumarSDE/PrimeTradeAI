const { z } = require("zod");

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ObjectId");

const listTasksSchema = z.object({
  query: z.object({
    status: z.enum(["todo", "in_progress", "done"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10)
  })
});

const taskIdSchema = z.object({
  params: z.object({
    id: objectId
  })
});

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().max(1000).optional(),
    status: z.enum(["todo", "in_progress", "done"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional()
  })
});

const updateTaskSchema = z.object({
  params: z.object({
    id: objectId
  }),
  body: z
    .object({
      title: z.string().trim().min(3).max(120).optional(),
      description: z.string().trim().max(1000).optional(),
      status: z.enum(["todo", "in_progress", "done"]).optional(),
      priority: z.enum(["low", "medium", "high"]).optional()
    })
    .refine((value) => Object.keys(value).length > 0, "At least one field is required")
});

module.exports = {
  createTaskSchema,
  listTasksSchema,
  taskIdSchema,
  updateTaskSchema
};
