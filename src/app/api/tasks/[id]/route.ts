import db from "@/lib/db";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
const { id } = await ctx.params;
const body = await req.json();

if (body.column) {
db.prepare(`UPDATE tasks SET column_name = ? WHERE id = ?`).run(String(body.column), Number(id));
}
if (body.title) {
db.prepare(`UPDATE tasks SET title = ? WHERE id = ?`).run(String(body.title), Number(id));
}

return Response.json({ ok: true });
}

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
const { id } = await ctx.params;
db.prepare(`DELETE FROM tasks WHERE id = ?`).run(Number(id));
return Response.json({ ok: true });
}
