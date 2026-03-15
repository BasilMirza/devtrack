'use client';

import { useState } from "react";
import { Project } from "@/lib/types";

type Props = {
  projects: Project[];
  onCreate: (payload: { name: string; description?: string }) => Promise<void>;
  selectedProjectId?: string;
  onSelect: (projectId: string) => void;
};

export default function ProjectPanel({ projects, onCreate, selectedProjectId, onSelect }: Props) {
  const [name, setName] = useState("DevTrack Demo Project");
  const [description, setDescription] = useState("Sample project demonstrating project tracking, task management, and workflow states..");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onCreate({ name, description });
    setLoading(false);
    setName("");
    setDescription("");
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
      <h3 className="text-xl font-semibold">Projects</h3>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Project name"/>
        <textarea className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3" value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Project description"/>
        <button disabled={loading} className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold">{loading ? "Creating..." : "Create Project"}</button>
      </form>

      <div className="mt-6 space-y-3">
        {projects.map((project) => (
          <button
            key={project.id}
            onClick={() => onSelect(project.id)}
            className={`w-full rounded-2xl border p-4 text-left ${selectedProjectId === project.id ? "border-blue-500 bg-blue-500/10" : "border-slate-800 bg-slate-950/50"}`}
          >
            <div className="font-semibold">{project.name}</div>
            <div className="mt-1 text-sm text-slate-400">{project.description}</div>
            <div className="mt-2 text-xs text-slate-500">{project.tasks?.length || 0} tasks</div>
          </button>
        ))}
      </div>
    </div>
  );
}
