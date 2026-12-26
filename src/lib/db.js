/**
 * CloudWise — Stateless Cloud PostgreSQL Helper (Neon / Supabase Postgres)
 *
 * Uses DATABASE_URL strictly from environment variables.
 * No in-memory fallback and no local disk storage.
 */

import { Pool } from "pg";

export class DatabaseConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

function shouldUseSsl(connectionString) {
  if (!connectionString) return false;
  if (
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1")
  ) {
    return false;
  }
  return true;
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

export function getPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new DatabaseConfigError(
      "DATABASE_URL is not configured. Add your Neon or Supabase Postgres connection string to .env.local (or hosting env vars)."
    );
  }

  // Reuse pool across serverless warm invocations / Next.js hot reloads
  if (!globalThis.__cloudwisePgPool) {
    globalThis.__cloudwisePgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30000,
      ssl: shouldUseSsl(connectionString)
        ? { rejectUnauthorized: false }
        : false,
    });
  }

  return globalThis.__cloudwisePgPool;
}

let tableReadyPromise = null;

export async function ensureScenariosTable() {
  const pool = getPool();

  if (!tableReadyPromise) {
    tableReadyPromise = pool
      .query(`
        CREATE TABLE IF NOT EXISTS scenarios (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          input_json JSONB NOT NULL,
          result_json JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)
      .then(() =>
        pool.query(`
          CREATE INDEX IF NOT EXISTS idx_scenarios_created_at
          ON scenarios (created_at DESC);
        `)
      )
      .catch((err) => {
        // Reset cached promise so a transient failure can retry
        tableReadyPromise = null;
        throw err;
      });
  }

  await tableReadyPromise;
  return pool;
}
