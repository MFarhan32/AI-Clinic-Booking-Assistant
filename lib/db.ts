import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "@prisma/client";
import { add, dateOf, slots, Doc } from "./clinic";
const root = globalThis as unknown as { clinic?: PrismaClient };
export const db = (root.clinic ??= new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 4 }),
}));
export const today = process.env.CLINIC_TODAY!;
export async function reset(tx: Prisma.TransactionClient) {
  if (!today || add(today, 0) !== today) throw Error("Invalid CLINIC_TODAY");
  await tx.chat.deleteMany();
  await tx.change.deleteMany();
  await tx.appointment.deleteMany();
  function upcoming(weekday: number, doc: Doc, time: string) {
    const day = add(today, (weekday - dateOf(today).getUTCDay() + 7) % 7);
    const start = day + "T" + time;
    if (!slots(doc, day).includes(start)) throw Error("Invalid seed");
    return { doctor: doc, start };
  }
  await tx.appointment.createMany({
    data: [
      { patient: "bilal", ...upcoming(4, "nadia", "11:00") },
      { patient: "usama", ...upcoming(3, "kashif", "16:00") },
      { patient: "rabia", reason: "Child", ...upcoming(4, "amna", "11:00") },
    ],
  });
  await tx.setting.upsert({
    where: { id: "seed" },
    create: { id: "seed", value: today },
    update: { value: today },
  });
}
