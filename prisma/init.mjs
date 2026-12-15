import pg from "pg";
import { readFile } from "node:fs/promises";
if (!process.env.DATABASE_URL) throw Error("DATABASE_URL is required");
const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
await c.connect();
try {
  await c.query("BEGIN");
  await c.query("SELECT pg_advisory_xact_lock(653231)");
  await c.query(
    "CREATE TABLE IF NOT EXISTS clinic_migrations (version TEXT PRIMARY KEY)",
  );
  for (const version of ["001_init"]) {
    const applied = await c.query(
      "SELECT version FROM clinic_migrations WHERE version=$1",
      [version],
    );
    if (!applied.rowCount) {
      await c.query(
        await readFile(
          new URL(
            "./migrations/" + version + "/migration.sql",
            import.meta.url,
          ),
          "utf8",
        ),
      );
      await c.query("INSERT INTO clinic_migrations VALUES ($1)", [version]);
    }
  }
  await c.query("COMMIT");
} finally {
  await c.end();
}
