import { db, reset } from "../lib/db";
async function main() {
  if (
    process.argv.includes("--reset") ||
    !(await db.setting.findUnique({ where: { id: "seed" } }))
  ) {
    await db.$transaction(reset);
    console.log("Three demo visits restored.");
  } else console.log("Existing demo preserved.");
}
main()
  .catch(() => {
    console.error(
      "Seed failed. Check DATABASE_URL, migrations and CLINIC_TODAY.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
