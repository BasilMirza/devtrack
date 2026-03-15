export type User = {
  id: string;
  name: string;
  email: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type Project = {
  id: string;
  name: string;
  description?: string | null;
  tasks?: Task[];
};

export type Comment = {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string };
};

export type Task = {
  id: string;
  title: string;
  description?: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate?: string | null;
  assignee?: User | null;
  comments?: Comment[];
  projectId: string;
};

export type DashboardStats = {
  projectsCount: number;
  tasksCount: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
};
