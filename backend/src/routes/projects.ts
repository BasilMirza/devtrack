import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../types";

const router = Router();
router.use(requireAuth);

router.get("/", async (req: AuthRequest, res) => {
  const projects = await prisma.project.findMany({
    where: { memberships: { some: { userId: req.user!.userId } } },
    include: {
      memberships: { include: { user: { select: { id: true, name: true, email: true } } } },
      tasks: true
    },
    orderBy: { createdAt: "desc" }
  });
  res.json(projects);
});

router.post("/", async (req: AuthRequest, res) => {
  const schema = z.object({
    name: z.string().min(2),
    description: z.string().optional()
  });

  try {
    const data = schema.parse(req.body);
    const project = await prisma.project.create({
      data: {
        name: data.name,
        description: data.description,
        memberships: {
          create: { userId: req.user!.userId, role: "owner" }
        }
      },
      include: { memberships: true }
    });
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ message: "Invalid project payload", error });
  }
});

router.get("/dashboard", async (req: AuthRequest, res) => {
  const membershipProjects = await prisma.membership.findMany({
    where: { userId: req.user!.userId },
    select: { projectId: true }
  });

  const projectIds = membershipProjects.map((m) => m.projectId);

  const [projectsCount, tasksCount, completedTasks, inProgressTasks, todoTasks] = await Promise.all([
    prisma.project.count({ where: { id: { in: projectIds } } }),
    prisma.task.count({ where: { projectId: { in: projectIds } } }),
    prisma.task.count({ where: { projectId: { in: projectIds }, status: "DONE" } }),
    prisma.task.count({ where: { projectId: { in: projectIds }, status: "IN_PROGRESS" } }),
    prisma.task.count({ where: { projectId: { in: projectIds }, status: "TODO" } })
  ]);

  res.json({
    projectsCount,
    tasksCount,
    completedTasks,
    inProgressTasks,
    todoTasks
  });
});

export default router;
