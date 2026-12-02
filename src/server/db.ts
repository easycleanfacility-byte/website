// The admin panel's database: SQLite through libSQL.
// - Hosted (Vercel): a Turso database, set with TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.
// - Local: a file at DATA_DIR/ecfs.db (default ./data), so development needs no account.
// Uploads in local mode live in DATA_DIR/uploads; hosted uploads go to Vercel Blob (media.ts).
// Server-only: anything under src/server/ is blocked from the browser bundle (vite.config.ts).
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Client, InArgs, InStatement } from "@libsql/client";
import "./env.ts";

export function dataDir() {
  return resolve(process.env["DATA_DIR"]?.trim() || "data");
}

export function uploadsDir() {
  return join(dataDir(), "uploads");
}

/**
 * The hosted database address, or null to use the local file. TURSO_DATABASE_URL and
 * TURSO_AUTH_TOKEN are preferred, but Vercel's Turso integration names its variables after a
 * prefix chosen when connecting (e.g. STORAGE_URL / STORAGE_AUTH_TOKEN), so any variable holding
 * a libsql:// address is found too, with the token that shares its prefix.
 */
export function remoteDatabase(env: NodeJS.ProcessEnv = process.env) {
  const value = (name: string) => env[name]?.trim() || undefined;
  let url = value("TURSO_DATABASE_URL") ?? value("DATABASE_URL");
  let prefixes = ["TURSO", "TURSO_DATABASE", "DATABASE"];
  if (!url) {
    const name = Object.keys(env)
      .sort()
      .find((key) => /_URL$/.test(key) && /^libsql:\/\//i.test(value(key) ?? ""));
    if (!name) return null;
    url = value(name)!;
    const prefix = name.replace(/(_DATABASE)?_URL$/, "");
    prefixes = [prefix, `${prefix}_DATABASE`, ...prefixes];
  }
  const authToken = prefixes
    .flatMap((p) => [`${p}_AUTH_TOKEN`, `${p}_TOKEN`])
    .map(value)
    .find(Boolean);
  return authToken ? { url, authToken } : { url };
}

// Append only: each entry runs once, in order, and bumps schema_version.
// Entries may hold several statements, each ending with ";" at the end of a line.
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
  // 3: hosted uploads live in Vercel Blob, so each file keeps its full address; and a
  // counter that every content change bumps, so each server instance knows to reload.
  `
  ALTER TABLE media ADD COLUMN url TEXT;
  CREATE TABLE content_version (id INTEGER PRIMARY KEY CHECK (id = 1), v INTEGER NOT NULL);
  INSERT INTO content_version (id, v) VALUES (1, 0);
  `,
];

const statements = (sql: string) =>
  sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter(Boolean);

async function schemaVersion(client: Client) {
  const row = (await client.execute("SELECT version FROM schema_version WHERE id = 1")).rows[0];
  return Number(row?.["version"] ?? 0);
}

export async function migrate(client: Client) {
  await client.execute(
    "CREATE TABLE IF NOT EXISTS schema_version (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL)",
  );
  if (!(await client.execute("SELECT 1 FROM schema_version")).rows.length) {
    // Local databases made before schema_version existed kept their version here.
    let legacy = 0;
    try {
      legacy = Number((await client.execute("PRAGMA user_version")).rows[0]?.[0] ?? 0);
    } catch {
      /* not supported: a new database */
    }
    await client.execute({
      sql: "INSERT OR IGNORE INTO schema_version (id, version) VALUES (1, ?)",
      args: [legacy],
    });
  }
  for (let i = await schemaVersion(client); i < migrations.length; i++) {
    try {
      await client.batch(
        [
          ...statements(migrations[i]!),
          { sql: "UPDATE schema_version SET version = ? WHERE id = 1", args: [i + 1] },
        ],
        "write",
      );
    } catch (error) {
      // Another server instance may have just run the same step.
      if ((await schemaVersion(client)) > i) continue;
      throw error;
    }
  }
}

type Row = Record<string, unknown>;

/** Small promise-based wrapper with the same shape everywhere the server reads or writes. */
export class Db {
  readonly client: Client;

  // A plain field, not a constructor parameter property: scripts/ run this file with Node's
  // built-in TypeScript support, which only strips types.
  constructor(client: Client) {
    this.client = client;
  }

  private static plain(columns: string[], row: ArrayLike<unknown>): Row {
    return Object.fromEntries(columns.map((c, i) => [c, row[i]]));
  }

  async all<T = Row>(sql: string, ...args: unknown[]): Promise<T[]> {
    const result = await this.client.execute({ sql, args: args as InArgs });
    return result.rows.map((r) => Db.plain(result.columns, r) as T);
  }

  async get<T = Row>(sql: string, ...args: unknown[]): Promise<T | undefined> {
    return (await this.all<T>(sql, ...args))[0];
  }

  async run(sql: string, ...args: unknown[]) {
    const result = await this.client.execute({ sql, args: args as InArgs });
    return { changes: result.rowsAffected, lastInsertRowid: Number(result.lastInsertRowid ?? 0) };
  }

  /** Runs every statement in one transaction: all apply, or none do. */
  async transaction(steps: InStatement[]) {
    await this.client.batch(steps, "write");
  }
}

// "ecfs.db" held the earlier node:sqlite connection; a running dev server may still have one.
const legacyKey = Symbol.for("ecfs.db");
const globalKey = Symbol.for("ecfs.libsql");
type GlobalWithDb = typeof globalThis & {
  [globalKey]?: { target: string; db: Promise<Db> };
  [legacyKey]?: { db?: { close?: () => void } };
};

async function open(target: string): Promise<Db> {
  const remote = remoteDatabase();
  let client: Client;
  if (remote) {
    // The HTTP client has no native parts, so it runs anywhere (including Vercel functions).
    const { createClient } = await import("@libsql/client/web");
    client = createClient(remote);
  } else {
    if (process.env["VERCEL"]) {
      throw new Error(
        "No database configured: connect a Turso database to this project in Vercel (Storage), or set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.",
      );
    }
    mkdirSync(uploadsDir(), { recursive: true });
    const { createClient } = await import("@libsql/client");
    client = createClient({ url: target });
    await client.execute("PRAGMA journal_mode = WAL");
    await client.execute("PRAGMA busy_timeout = 5000");
  }
  await client.execute("PRAGMA foreign_keys = ON").catch(() => undefined);
  await migrate(client);
  return new Db(client);
}

/** One shared connection per database (kept on globalThis so dev-server reloads reuse it). */
export function getDb(): Promise<Db> {
  const g = globalThis as GlobalWithDb;
  if (g[legacyKey]) {
    try {
      g[legacyKey].db?.close?.();
    } catch {
      /* already closed */
    }
    delete g[legacyKey];
  }
  const remote = remoteDatabase();
  const target = remote ? remote.url : `file:${join(dataDir(), "ecfs.db")}`;
  const cached = g[globalKey];
  if (cached && cached.target === target) return cached.db;
  if (cached) void cached.db.then((db) => db.client.close()).catch(() => undefined);
  const db = open(target);
  // Don't keep a failed connection around: the next request tries again.
  db.catch(() => {
    if (g[globalKey]?.db === db) delete g[globalKey];
  });
  g[globalKey] = { target, db };
  return db;
}

/** Test helper: close the shared connection so the next getDb() reopens (e.g. a new DATA_DIR). */
export async function closeDb() {
  const g = globalThis as GlobalWithDb;
  const cached = g[globalKey];
  delete g[globalKey];
  if (cached) (await cached.db.catch(() => null))?.client.close();
}
