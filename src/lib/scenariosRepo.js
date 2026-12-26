/**
 * CloudWise — Scenario Repository (PostgreSQL CRUD)
 */

import crypto from "crypto";
import { ensureScenariosTable } from "@/lib/db";

function generateScenarioId() {
  return crypto.randomBytes(6).toString("base64url");
}

function mapRow(row) {
  return {
    id: row.id,
    name: row.name,
    input: row.input_json,
    result: row.result_json,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export async function createScenario({ name, input, result }) {
  const pool = await ensureScenariosTable();
  const id = generateScenarioId();
  const cleanName = String(name || "Untitled Scenario").trim().slice(0, 80) || "Untitled Scenario";

  const { rows } = await pool.query(
    `
      INSERT INTO scenarios (id, name, input_json, result_json)
      VALUES ($1, $2, $3::jsonb, $4::jsonb)
      RETURNING id, name, input_json, result_json, created_at;
    `,
    [id, cleanName, JSON.stringify(input), JSON.stringify(result)]
  );

  return mapRow(rows[0]);
}

export async function getScenarioById(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId || !/^[a-zA-Z0-9_-]{3,32}$/.test(cleanId)) {
    return null;
  }

  const pool = await ensureScenariosTable();
  const { rows } = await pool.query(
    `
      SELECT id, name, input_json, result_json, created_at
      FROM scenarios
      WHERE id = $1
      LIMIT 1;
    `,
    [cleanId]
  );

  return rows[0] ? mapRow(rows[0]) : null;
}

export async function listScenarios(limit = 50) {
  const pool = await ensureScenariosTable();
  const safeLimit = Math.min(Math.max(1, Number(limit) || 50), 100);

  const { rows } = await pool.query(
    `
      SELECT id, name, input_json, result_json, created_at
      FROM scenarios
      ORDER BY created_at DESC
      LIMIT $1;
    `,
    [safeLimit]
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    users: row.input_json?.users ?? 0,
    peakRps: row.result_json?.costs?.traffic?.peakRps ?? 0,
    serviceModel: row.result_json?.recommendation?.serviceModel ?? "-",
    deploymentModel: row.result_json?.recommendation?.deploymentModel ?? "-",
    cheapestLabel: row.result_json?.costs?.cheapestOverall?.label ?? "-",
    cheapestTotal: row.result_json?.costs?.cheapestOverall?.total ?? 0,
  }));
}
