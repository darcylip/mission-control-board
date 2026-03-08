import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "mission-control.db"));

db.exec(`
CREATE TABLE IF NOT EXISTS tasks (
id INTEGER PRIMARY KEY AUTOINCREMENT,
title TEXT NOT NULL,
description TEXT DEFAULT '',
column_name TEXT NOT NULL CHECK(column_name IN ('Backlog','In Progress','Blocked','Complete')),
priority TEXT DEFAULT 'Medium',
created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS security_audits (
id INTEGER PRIMARY KEY AUTOINCREMENT,
score INTEGER NOT NULL,
findings_json TEXT NOT NULL,
raw_output TEXT DEFAULT '',
created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

const count = db.prepare("SELECT COUNT(*) as c FROM tasks").get() as { c: number };
if (count.c === 0) {
const seed = db.prepare("INSERT INTO tasks (title, column_name, priority) VALUES (?, ?, ?)");
seed.run("Wire real status API", "Backlog", "High");
seed.run("Wire health API", "Backlog", "High");
seed.run("Build mission control UI", "In Progress", "High");
seed.run("GitHub auto-deploy connection", "Blocked", "Medium");
seed.run("Initial Vercel deployment", "Complete", "High");
}

export default db;
