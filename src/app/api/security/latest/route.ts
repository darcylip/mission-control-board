import db from "@/lib/db";

export async function GET() {
const row = db
.prepare(`
SELECT id, score, findings_json, created_at
FROM security_audits
ORDER BY id DESC
LIMIT 1
`)
.get() as
| { id: number; score: number; findings_json: string; created_at: string }
| undefined;

if (!row) {
return Response.json({
score: 0,
lastRun: null,
findings: ["No audit run yet"],
});
}

return Response.json({
score: row.score,
lastRun: row.created_at,
findings: JSON.parse(row.findings_json),
});
}
