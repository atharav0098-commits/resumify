import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

type Globals = typeof globalThis & {
  __resumifyPool?: Pool;
  __resumifySchema?: Promise<void>;
};
const g = globalThis as Globals;

/**
 * The pool is created lazily so `next build` never needs DATABASE_URL.
 * The error is only thrown when a request actually touches the database.
 */
export function getPool(): Pool {
  if (g.__resumifyPool) return g.__resumifyPool;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  g.__resumifyPool = new Pool({ connectionString: url, max: 5 });
  return g.__resumifyPool;
}

export function getDb() {
  return drizzle(getPool());
}

/** Creates the tables on first use, so no manual migration step is needed. */
export function ensureSchema(): Promise<void> {
  if (!g.__resumifySchema) {
    g.__resumifySchema = (async () => {
      const pool = getPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          email text NOT NULL UNIQUE,
          password_hash text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS sessions (
          token_hash text PRIMARY KEY,
          user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at timestamptz NOT NULL
        );
        CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
        CREATE TABLE IF NOT EXISTS resumes (
          user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          id text NOT NULL,
          data jsonb NOT NULL,
          updated_at bigint NOT NULL,
          PRIMARY KEY (user_id, id)
        );
      `);
    })().catch((err) => {
      g.__resumifySchema = undefined; // allow a retry on the next request
      throw err;
    });
  }
  return g.__resumifySchema;
}
