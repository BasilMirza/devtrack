'use client';

import { useMemo, useState } from "react";
import { Project, Task } from "@/lib/types";

type Props = {
  project?: Project;
  tasks: Task[];
  onCreateTask: (payload: {
    projectId: string;
    title: string;
    description?: string;
    status: "TODO" | "IN_PROGRESS" | "DONE";
    priority: "LOW" | "MEDIUM" | "HIGH";
  }) => Promise<void>;
  onMoveTask: (taskId: string, status: "TODO" | "IN_PROGRESS" | "DONE") => Promise<void>;
};

const columns: Array<Task["status"]> = ["TODO", "IN_PROGRESS", "DONE"];

export default function TaskBoard({ project, tasks, onCreateTask, onMoveTask }: Props) {
  const [title, setTitle] = useState("Create Prisma schema");
  const [description, setDescription] = useState("Design users, projects, tasks, and comments.");
  const [priority, setPriority] = useState<Task["priority"]>("HIGH");

  const grouped = useMemo(
    () =>
      columns.reduce((acc, status) => {
        acc[status] = tasks.filter((t) => t.status === status);
        return acc;
      }, {} as Record<Task["status"], Task[]>),
    [tasks]
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    await onCreateTask({
      projectId: project.id,
      title,
      description,
      status: "TODO",
      priority
    });
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
        <h3 className="text-xl font-semibold">Task Board</h3>
        {!project ? (
          <p className="mt-3 text-slate-400">Create or select a project to start adding tasks.</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-slate-400">Selected project: {project.name}</p>
            <form onSubmit={submit} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
              <input className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3" value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Task title"/>
              <input className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3" value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Task description"/>
              <select className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3" value={priority} onChange={(e)=>setPriority(e.target.value as Task["priority"])}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
              <button className="md:col-span-3 rounded-full bg-emerald-600 px-5 py-3 font-semibold text-white">Add Task</button>
            </form>
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {columns.map((status) => (
          <div key={status} className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
            <h4 className="mb-4 text-lg font-semibold">{status.replace("_", " ")}</h4>
            <div className="space-y-3">
              {grouped[status]?.map((task) => (
                <div key={task.id} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{task.title}</div>
                      <div className="mt-1 text-sm text-slate-400">{task.description}</div>
                    </div>
                    <span className="rounded-full bg-slate-800 px-2 py-1 text-xs">{task.priority}</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {columns.filter((col) => col !== task.status).map((col) => (
                      <button
                        key={col}
                        onClick={() => onMoveTask(task.id, col)}
                        className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-200"
                      >
                        Move to {col.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {grouped[status]?.length === 0 && <div className="text-sm text-slate-500">No tasks yet.</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
