"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
id: number;
title: string;
column: "Backlog" | "In Progress" | "Blocked" | "Complete";
priority: string;
};

const COLS: Task["column"][] = ["Backlog", "In Progress", "Blocked", "Complete"];

export default function Home() {
const [status, setStatus] = useState<any>(null);
const [health, setHealth] = useState<any>(null);
const [security, setSecurity] = useState<any>(null);
const [tasks, setTasks] = useState<Task[]>([]);
const [newTask, setNewTask] = useState("");

async function loadAll() {
const [s, h, sec, t] = await Promise.all([
fetch("/api/status").then((r) => r.json()),
fetch("/api/health").then((r) => r.json()),
fetch("/api/security/latest").then((r) => r.json()),
fetch("/api/tasks").then((r) => r.json()),
]);
setStatus(s);
setHealth(h);
setSecurity(sec);
setTasks(t);
}

useEffect(() => {
loadAll();
}, []);

async function runAudit() {
await fetch("/api/security/run", { method: "POST" });
await loadAll();
}

async function addTask() {
if (!newTask.trim()) return;
await fetch("/api/tasks", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ title: newTask, column: "Backlog", priority: "Medium" }),
});
setNewTask("");
await loadAll();
}

async function moveTask(id: number, column: Task["column"]) {
await fetch(`/api/tasks/${id}`, {
method: "PATCH",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ column }),
});
await loadAll();
}

const grouped = useMemo(() => {
const map: Record<Task["column"], Task[]> = {
Backlog: [],
"In Progress": [],
Blocked: [],
Complete: [],
};
for (const t of tasks) map[t.column].push(t);
return map;
}, [tasks]);

return (
<main className="min-h-screen bg-zinc-950 p-6 text-zinc-100">
<div className="mx-auto max-w-7xl space-y-6">
<h1 className="text-3xl font-bold">Mission Control Board</h1>

<section className="grid grid-cols-1 gap-4 md:grid-cols-3">
<Card
title="Agent Status"
value={status?.status ?? "..."}
sub={`${status?.agent ?? ""} • ${status?.mode ?? ""}`}
/>
<Card
title="System Health"
value={`${health?.memoryUsedPct ?? "..."}% RAM`}
sub={`CPU load: ${health?.cpuLoad1m ?? "..."}`}
/>
<Card
title="Security Score"
value={`${security?.score ?? "..."} / 100`}
sub={`Last run: ${security?.lastRun ?? "Never"}`}
/>
</section>

<section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
<div className="flex items-center justify-between">
<h2 className="text-lg font-semibold">Outstanding Security Issues</h2>
<button
onClick={runAudit}
className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium hover:bg-emerald-500"
>
Run Audit
</button>
</div>
<ul className="mt-3 list-disc space-y-1 pl-5 text-zinc-300">
{(security?.findings ?? ["No data"]).map((i: string) => (
<li key={i}>{i}</li>
))}
</ul>
</section>

<section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
<h2 className="mb-3 text-lg font-semibold">Add Task</h2>
<div className="flex gap-2">
<input
value={newTask}
onChange={(e) => setNewTask(e.target.value)}
placeholder="Task title"
className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2"
/>
<button
onClick={addTask}
className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium hover:bg-blue-500"
>
Add
</button>
</div>
</section>

<section>
<h2 className="mb-3 text-lg font-semibold">Kanban</h2>
<div className="grid grid-cols-1 gap-4 md:grid-cols-4">
{COLS.map((col) => (
<div key={col} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
<h3 className="mb-3 font-semibold">{col}</h3>
<div className="space-y-2">
{grouped[col].map((t) => (
<div
key={t.id}
className="space-y-2 rounded-xl border border-zinc-700 bg-zinc-800 p-3 text-sm"
>
<div>{t.title}</div>
<select
value={t.column}
onChange={(e) => moveTask(t.id, e.target.value as Task["column"])}
className="w-full rounded border border-zinc-600 bg-zinc-900 px-2 py-1 text-xs"
>
{COLS.map((c) => (
<option key={c} value={c}>
{c}
</option>
))}
</select>
</div>
))}
</div>
</div>
))}
</div>
</section>
</div>
</main>
);
}

function Card({ title, value, sub }: { title: string; value: string; sub: string }) {
return (
<div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
<p className="text-sm text-zinc-400">{title}</p>
<p className="mt-1 text-2xl font-semibold">{value}</p>
<p className="mt-1 text-xs text-zinc-500">{sub}</p>
</div>
);
}
