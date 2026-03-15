'use client';

import { useEffect, useMemo, useState } from "react";
import AuthForm from "@/components/AuthForm";
import ProjectPanel from "@/components/ProjectPanel";
import TaskBoard from "@/components/TaskBoard";
import { apiFetch } from "@/lib/api";
import { AuthResponse, DashboardStats, Project, Task, User } from "@/lib/types";

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId),
    [projects, selectedProjectId]
  );

  const loadProjects = async () => {
    const data = await apiFetch<Project[]>("/api/projects");
    setProjects(data);
    if (!selectedProjectId && data[0]) setSelectedProjectId(data[0].id);
  };

  const loadTasks = async (projectId: string) => {
    const data = await apiFetch<Task[]>(`/api/tasks/${projectId}`);
    setTasks(data);
  };

  const loadStats = async () => {
    const data = await apiFetch<DashboardStats>("/api/projects/dashboard");
    setStats(data);
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("devtrack_user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => {
    if (!user) return;
    loadProjects().catch(console.error);
    loadStats().catch(console.error);
  }, [user]);

  useEffect(() => {
    if (selectedProjectId) {
      loadTasks(selectedProjectId).catch(console.error);
    }
  }, [selectedProjectId]);

  const onAuth = (value: AuthResponse) => {
    setUser(value.user);
  };

  const createProject = async (payload: { name: string; description?: string }) => {
    await apiFetch("/api/projects", { method: "POST", body: JSON.stringify(payload) });
    await loadProjects();
    await loadStats();
  };

  const createTask = async (payload: {
    projectId: string;
    title: string;
    description?: string;
    status: "TODO" | "IN_PROGRESS" | "DONE";
    priority: "LOW" | "MEDIUM" | "HIGH";
  }) => {
    await apiFetch("/api/tasks", { method: "POST", body: JSON.stringify(payload) });
    await loadTasks(payload.projectId);
    await loadProjects();
    await loadStats();
  };

  const moveTask = async (taskId: string, status: "TODO" | "IN_PROGRESS" | "DONE") => {
    await apiFetch(`/api/tasks/${taskId}`, { method: "PATCH", body: JSON.stringify({ status }) });
    if (selectedProjectId) await loadTasks(selectedProjectId);
    await loadStats();
  };

  const logout = () => {
    localStorage.removeItem("devtrack_token");
    localStorage.removeItem("devtrack_user");
    setUser(null);
    setProjects([]);
    setTasks([]);
    setStats(null);
  };

  if (!user) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.2),_transparent_35%),linear-gradient(to_bottom,_#020617,_#0f172a)] px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10">
            <div className="mb-4 inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-sm text-blue-300">Full-Stack Demo Project</div>
            <h1 className="text-5xl font-bold tracking-tight">DevTrack</h1>
            <p className="mt-4 max-w-3xl text-lg text-slate-300">
              A production-style developer project and issue tracker with authentication, project management, tasks, and dashboard analytics.
            </p>
          </div>
          <AuthForm onAuth={onAuth} />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.2),_transparent_35%),linear-gradient(to_bottom,_#020617,_#0f172a)] px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-sm text-blue-300">Full-Stack Project</div>
            <h1 className="text-4xl font-bold">DevTrack — Developer Project & Issue Tracker</h1>
            <p className="mt-3 max-w-3xl text-slate-300">
              Manage engineering projects, tasks, priorities, and progress in a clean dashboard.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm">
              Logged in as <span className="font-semibold">{user.name}</span>
            </div>
            <button onClick={logout} className="rounded-full border border-slate-700 px-4 py-2 text-sm">Logout</button>
          </div>
        </header>

        <section className="mb-8 grid gap-4 md:grid-cols-4">
          <StatCard title="Projects" value={stats?.projectsCount ?? 0} />
          <StatCard title="Tasks" value={stats?.tasksCount ?? 0} />
          <StatCard title="In Progress" value={stats?.inProgressTasks ?? 0} />
          <StatCard title="Completed" value={stats?.completedTasks ?? 0} />
        </section>

        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <ProjectPanel
            projects={projects}
            selectedProjectId={selectedProjectId}
            onSelect={setSelectedProjectId}
            onCreate={createProject}
          />
          <TaskBoard project={selectedProject} tasks={tasks} onCreateTask={createTask} onMoveTask={moveTask} />
        </div>
      </div>
    </main>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <p className="text-sm uppercase tracking-wide text-slate-400">{title}</p>
      <p className="mt-2 text-4xl font-bold">{value}</p>
    </div>
  );
}
