import { NextRequest, NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { Prisma } from "@prisma/client";
import { db, reset, today } from "../../lib/db";
import { respond, check } from "../../lib/assistant";
import {
  people,
  role,
  Conversation,
  Reply,
  fmt,
  slots,
  doctors,
} from "../../lib/clinic";

export const runtime = "nodejs";
const secret = () => {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw Error("Configure JWT_SECRET");
  return new TextEncoder().encode(s);
};
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const error = (message: string, status = 400) =>
  json({ error: message }, status);
const stale = () =>
  error(
    "This conversation changed. Refresh to see the latest appointments.",
    409,
  );
async function session(req: NextRequest) {
  const token = req.cookies.get("clinic")?.value;
  if (token)
    try {
      return (await jwtVerify(token, secret(), { algorithms: ["HS256"] }))
        .payload.sub;
    } catch {}
}
async function state(user: string) {
  const type = role(user);
  const visits = await db.appointment.findMany({
    where:
      type === "patient"
        ? { patient: user, status: "BOOKED" }
        : type === "doctor"
          ? { doctor: user }
          : {},
    orderBy: { start: "asc" },
  });
  const history =
    type === "reception"
      ? await db.change.findMany({ orderBy: { id: "desc" } })
      : [];
  const chat =
    type === "patient"
      ? await db.chat.findUnique({ where: { patient: user } })
      : null;
  return json({
    user,
    today,
    visits,
    history,
    chat: chat?.data ?? { messages: [] },
    revision: chat?.revision ?? "",
    ai: !!process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  });
}
export async function GET(req: NextRequest) {
  try {
    const user = await session(req);
    return user ? await state(user) : json({ today, user: "" });
  } catch {
    return error("Cannot load clinic. Check database and configuration.", 503);
  }
}
class Stale extends Error {}
export async function POST(req: NextRequest) {
  try {
    if (
      !req.headers.get("content-type")?.startsWith("application/json") ||
      req.headers.get("sec-fetch-site") === "cross-site"
    )
      return error("Invalid request.", 403);
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host"))
      return error("Invalid origin.", 403);
    const b = await req.json();
    if (b.op === "logout") {
      const r = json({ today, user: "" });
      r.cookies.delete("clinic");
      return r;
    }
    if (b.op === "login") {
      const id = Object.keys(people).find(
        (k) =>
          k + "@shifacare.example" === String(b.email).trim().toLowerCase(),
      );
      if (!id || b.password !== "Demo123!")
        return error("Incorrect demo email or password.", 401);
      const token = await new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(id)
        .setIssuedAt()
        .setExpirationTime("8h")
        .sign(secret());
      const r = await state(id);
      r.cookies.set("clinic", token, {
        httpOnly: true,
        sameSite: "lax",
        secure:
          !!process.env.DYNO ||
          req.headers.get("x-forwarded-proto") === "https",
        path: "/",
        maxAge: 28800,
      });
      return r;
    }
    const user = await session(req);
    if (!user) return error("Please sign in again.", 401);
    if (user !== b.user) return stale();
    if (b.op === "reset" && role(user) === "reception") {
      await db.$transaction(reset);
      return await state(user);
    }
    if (
      role(user) !== "patient" ||
      !["chat", "confirm", "decline"].includes(b.op)
    )
      return error("Access denied.", 403);
    const row = await db.chat.findUnique({ where: { patient: user } });
    if ((row?.revision ?? "") !== b.revision) return stale();
    const chat: Conversation = (row?.data as unknown as Conversation) ?? {
      messages: [],
    };
    const offer = chat.messages.at(-1)?.reply.offer;
    async function save(
      tx: Prisma.TransactionClient,
      question: string,
      reply: Reply,
      plan?: Conversation["plan"],
    ) {
      const data = JSON.parse(
        JSON.stringify({
          messages: [...chat.messages.slice(-49), { question, reply }],
          plan,
        }),
      );
      if (row) {
        const updated = await tx.chat.updateMany({
          where: { patient: user, revision: row.revision },
          data: { data, revision: crypto.randomUUID() },
        });
        if (!updated.count) throw new Stale();
      } else await tx.chat.create({ data: { patient: user!, data } });
    }
    if (b.op === "chat") {
      if (typeof b.text !== "string" || !b.text.trim() || b.text.length > 500)
        return error("Enter a request up to 500 characters.");
      const visits = await db.appointment.findMany({
        where: { patient: user, status: "BOOKED" },
      });
      const result = await respond(user, b.text.trim(), chat, visits);
      await save(db, b.text, result.reply, result.plan);
    } else {
      if (!offer || offer.token !== b.token) return stale();
      if (b.op === "decline")
        await save(db, "Cancel", {
          text: "Nothing changed. Your appointments are unchanged.",
        });
      else {
        const { doc, start, old, action } = offer;
        if (
          !slots(doc, start.slice(0, 10)).includes(start) ||
          start < today + "T09:00"
        )
          return stale();
        try {
          await db.$transaction(async (tx) => {
            let appointmentId: string;
            if (action === "book") {
              const a = await tx.appointment.create({
                data: {
                  patient: user,
                  doctor: doc,
                  start,
                  reason: doc === "amna" ? "Child" : "",
                },
              });
              appointmentId = a.id;
            } else {
              if (!old) throw new Stale();
              const updated = await tx.appointment.updateMany({
                where: {
                  id: old.id,
                  doctor: doc,
                  patient: user,
                  status: "BOOKED",
                  start: old.start,
                  version: old.version,
                },
                data: {
                  start,
                  status: action === "cancel" ? "CANCELLED" : "BOOKED",
                  version: { increment: 1 },
                },
              });
              if (!updated.count) throw new Stale();
              appointmentId = old.id;
            }
            const label = {
              book: "Booked",
              move: "Rescheduled",
              cancel: "Cancelled",
            }[action];
            await tx.change.create({
              data: {
                appointmentId,
                doctor: doc,
                patient: user,
                by: "patient",
                action: label,
                oldStart: old?.start,
                newStart: action === "cancel" ? null : start,
              },
            });
            await save(tx, "Confirm", {
              success: true,
              text:
                label +
                " successfully. " +
                doctors[doc].name +
                " · " +
                fmt(start),
            });
          });
        } catch (e) {
          if (!(
            e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === "P2002"
          ))
            throw e;
          const retry = await check(offer, user);
          await save(db, "Confirm", retry.reply, retry.plan);
        }
      }
    }
    return await state(user);
  } catch (e) {
    if (
      e instanceof Stale ||
      (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
    )
      return stale();
    console.error(
      "Clinic request failed",
      e instanceof Prisma.PrismaClientKnownRequestError
        ? e.code
        : "configuration or database",
    );
    return error(
      "Clinic service unavailable. Refresh to check your appointments before retrying.",
      503,
    );
  }
}
