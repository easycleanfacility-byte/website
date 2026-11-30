// Local SQLite database (Node's built-in node:sqlite, so there is no native module to build).
// Everything the admin panel stores lives in DATA_DIR: ecfs.db plus uploads/.
// Server-only: anything under src/server/ is blocked from the browser bundle (vite.config.ts).
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import "./env.ts";

export function dataDir() {
  return resolve(process.env["DATA_DIR"]?.trim() || "data");
}

export function uploadsDir() {
  return join(dataDir(), "uploads");
}

// Append only: each entry runs once, in order, and bumps PRAGMA user_version.
const migrations: string[] = [
  `
  CREATE TABLE admin_users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX sessions_user ON sessions(user_id);
  CREATE TABLE enquiries (
    id INTEGER PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    service TEXT NOT NULL,
    city TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
    notes TEXT NOT NULL DEFAULT '',
    ip TEXT
  );
  CREATE INDEX enquiries_created ON enquiries(created_at);
  CREATE TABLE content (
    key TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_by TEXT
  );
  CREATE TABLE media (
    id INTEGER PRIMARY KEY,
    file TEXT NOT NULL UNIQUE,
    original_name TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('image', 'video')),
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    alt TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  `,
  // 2: outcome of the email notification for each enquiry ('sent', 'failed' or 'off').
  `ALTER TABLE enquiries ADD COLUMN email_status TEXT;`,
];

export function migrate(db: DatabaseSync) {
  const { user_version: current } = db.prepare("PRAGMA user_version").get() as {
    user_version: number;
  };
  for (let i = current; i < migrations.length; i++) {
    db.exec("BEGIN");
    try {
      db.exec(migrations[i]!);
      db.exec(`PRAGMA user_version = ${i + 1}`);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}

export function openDatabase(file: string) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  migrate(db);
  return db;
}

const globalKey = Symbol.for("ecfs.db");
type GlobalWithDb = typeof globalThis & { [globalKey]?: { dir: string; db: DatabaseSync } };

/** One shared connection per DATA_DIR (kept on globalThis so dev-server reloads reuse it). */
export function getDb() {
  const g = globalThis as GlobalWithDb;
  const dir = dataDir();
  const cached = g[globalKey];
  if (cached && cached.dir === dir) return cached.db;
  cached?.db.close();
  mkdirSync(uploadsDir(), { recursive: true });
  const db = openDatabase(join(dir, "ecfs.db"));
  g[globalKey] = { dir, db };
  return db;
}

/** Test helper: close the shared connection so the next getDb() reopens (e.g. a new DATA_DIR). */
export function closeDb() {
  const g = globalThis as GlobalWithDb;
  g[globalKey]?.db.close();
  delete g[globalKey];
}
