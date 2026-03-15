import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../types";

const router = Router();
router.use(requireAuth);

router.get("/:projectId", async (req: AuthRequest, res) => {
  const { projectId } = req.params;
  const tasks = await prisma.task.findMany({
    where: { projectId },
    include: {
      assignee: { select: { id: true, name: true, email: true } },
      comments: { include: { author: { select: { id: true, name: true } } } }
    },
    orderBy: { createdAt: "desc" }
  });
  res.json(tasks);
});

router.post("/", async (req: AuthRequest, res) => {
  const schema = z.object({
    projectId: z.string(),
    title: z.string().min(2),
    description: z.string().optional(),
    status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
    assigneeId: z.string().optional(),
    dueDate: z.string().optional()
  });

  try {
    const data = schema.parse(req.body);
    const task = await prisma.task.create({
      data: {
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assigneeId: data.assigneeId,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined
      },
      include: { assignee: { select: { id: true, name: true, email: true } } }
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: "Invalid task payload", error });
  }
});

router.patch("/:taskId", async (req: AuthRequest, res) => {
  const { taskId } = req.params;
  const schema = z.object({
    title: z.string().min(2).optional(),
    description: z.string().optional(),
    status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).optional(),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
    assigneeId: z.string().nullable().optional(),
    dueDate: z.string().nullable().optional()
  });

  try {
    const data = schema.parse(req.body);
    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.priority !== undefined ? { priority: data.priority } : {}),
        ...(data.assigneeId !== undefined ? { assigneeId: data.assigneeId } : {}),
        ...(data.dueDate !== undefined
          ? { dueDate: data.dueDate ? new Date(data.dueDate) : null }
          : {})
      },
      include: { assignee: { select: { id: true, name: true, email: true } } }
    });
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: "Could not update task", error });
  }
});

router.post("/:taskId/comments", async (req: AuthRequest, res) => {
  const { taskId } = req.params;
  const schema = z.object({ body: z.string().min(1) });

  try {
    const data = schema.parse(req.body);
    const comment = await prisma.comment.create({
      data: {
        taskId,
        body: data.body,
        authorId: req.user!.userId
      },
      include: { author: { select: { id: true, name: true } } }
    });
    res.status(201).json(comment);
  } catch (error) {
    res.status(400).json({ message: "Invalid comment payload", error });
  }
});

export default router;
