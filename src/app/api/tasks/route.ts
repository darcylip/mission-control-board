import db from "@/lib/db";

export async function GET() {
const rows = db
.prepare(`
SELECT id, title, description, column_name as column, priority, created_at
FROM tasks
ORDER BY id DESC
`)
.all();
return Response.json(rows);
}

export async function POST(req: Request) {
const body = await req.json();
const title = String(body.title ?? "").trim();
const column = String(body.column ?? "Backlog");
const priority = String(body.priority ?? "Medium");

if (!title) return new Response("title required", { status: 400 });

const valid = ["Backlog", "In Progress", "Blocked", "Complete"];
const safeCol = valid.includes(column) ? column : "Backlog";

const info = db
.prepare(`
INSERT INTO tasks (title, description, column_name, priority)
VALUES (?, ?, ?, ?)
`)
.run(title, String(body.description ?? ""), safeCol, priority);

return Response.json({ id: info.lastInsertRowid });
}
