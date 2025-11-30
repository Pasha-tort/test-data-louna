import { sql } from "./client.js";
import { runMigrations } from "./migrate/index.js";
import { runSeed } from "./seed.js";

function waitForDB() {
  return new Promise((resolve) => {
    const interval = setInterval(async () => {
      try {
        await sql`SELECT 1`;
        clearInterval(interval);
        resolve();
      } catch (e) {
        console.error(e);
        console.log("Waiting for DB...");
      }
    }, 1000);
  });
}

async function main() {
  await waitForDB();

  console.log("DB is ready, running migrations...");
  await runMigrations().catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  });
  console.log("Migrations done, running seed...");
  await runSeed().catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
  console.log("Seed done.");
  process.exit(0);
}

main();
