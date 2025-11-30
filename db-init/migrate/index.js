import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { sql } from "../client.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureMigrationsTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      executed_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;
}

async function getExecutedMigrations() {
  const rows = await sql`SELECT name FROM migrations`;
  return new Set(rows.map((r) => r.name));
}

export async function runMigrations() {
  await ensureMigrationsTable();

  const migrationsDir = path.join(__dirname, "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const executed = await getExecutedMigrations();

  for (const file of files) {
    if (executed.has(file)) {
      console.log(`Skipping already executed migration: ${file}`);
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const sqlContent = fs.readFileSync(filePath, "utf8");

    console.log(`Executing migration: ${file}`);
    await sql.begin(async (tx) => {
      await tx.unsafe(sqlContent);
      await tx`INSERT INTO migrations (name) VALUES (${file})`;
    });

    console.log(`Migration executed: ${file}`);
  }

  console.log("All migrations executed.");
}
