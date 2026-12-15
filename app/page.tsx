"use client";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  LogOut,
  Plus,
  Send,
  MessagesSquare,
  TriangleAlert,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";
import { Button as B } from "@/components/ui/button";
import { dates } from "@/lib/dates";
import {
  State,
  Doc,
  people,
  role,
  doctors,
  fmt,
  ids,
  add,
  dateOf,
} from "@/lib/clinic";

function Logo({ label = "ShifaCare" }: { label?: string }) {
  return (
    <strong className="flex items-center gap-2 text-lg tracking-tight">
      <span className="grid place-items-center bg-[#ffbd3c] text-teal-950 w-9 h-9 rounded-xl">
        <Plus strokeWidth={4} size={21} />
      </span>
      {label}
    </strong>
  );
}
function Today({ day }: { day: string }) {
  return (
    <span className="date">
      <CalendarDays size={14} /> Clinic date: {fmt(day, true)}
    </span>
  );
}
function Login({
  day,
  submit,
  busy,
}: {
  day: string;
  submit: (email: string, pw: string) => void;
  busy: boolean;
}) {
  const [email, set] = useState(""),
    [password, pw] = useState("");
  let next = add(day, (4 - dateOf(day).getUTCDay() + 7) % 7);
  return (
    <main className="login">
      <section className="hero">
        <div>
          <Logo label="ShifaCare Family Clinic" />
          <h1>
            Your clinic visit, booked by <em>conversation.</em>
          </h1>
          <p>
            Tell the assistant what you need in plain words. It checks real
            schedules and changes nothing until you confirm.
          </p>
          <div className="sample" aria-label="Example conversation">
            <div className="bubble mine">Parson busy hoon, Friday kar do</div>
            <div className="bubble">
              11:00 on {fmt(add(next, 1), true)} is free. Move your appointment
              from {fmt(next, true)}?
            </div>
            <div className="flex gap-2">
              <span className="sampleYes">Confirm</span>
              <span className="sampleNo">Cancel</span>
            </div>
          </div>
          <div className="benefits">
            {[
              "No double bookings",
              "You confirm every change",
              "Your data stays private",
            ].map((x) => (
              <span key={x}>
                <Check size={15} />
                {x}
              </span>
            ))}
          </div>
          <Today day={day} />
        </div>
      </section>
      <section className="grid place-items-center p-5 sm:p-10">
        <div className="panel loginbox">
          <h2>Welcome back</h2>
          <p>Sign in to manage your appointments.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(email, password);
            }}
          >
            <label>
              Email
              <input
                type="email"
                autoComplete="username"
                placeholder="you@shifacare.example"
                required
                value={email}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Enter password"
                required
                value={password}
                onChange={(e) => pw(e.target.value)}
              />
            </label>
            <B disabled={busy} className="w-full mt-5 min-h-12">
              {busy ? "Signing in…" : "Sign in"}
            </B>
          </form>
          <div className="mt-6 pt-5 border-t">
            <h4>Demo accounts · tap to fill</h4>
            <div className="flex flex-wrap gap-2">
              {Object.keys(people)
                .filter((x) => role(x) !== "doctor")
                .map((x) => (
                  <B
                    key={x}
                    variant={x === "reception" ? "gold" : "outline"}
                    className="rounded-full px-3 text-[13px] min-h-10"
                    onClick={() => {
                      set(x + "@shifacare.example");
                      pw("Demo123!");
                    }}
                  >
                    {people[x].split(" ")[0]}
                  </B>
                ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
function Status({ s }: { s: string }) {
  return <span className={s === "BOOKED" ? "badge" : "badge off"}>{s}</span>;
}
function Staff({ data }: { data: State }) {
  const [doctor, set] = useState(""),
    [date, day] = useState("");
  const { visits, history, user } = data;
  const admin = user === "reception";
  const filtered = visits.filter(
    (v) => (!doctor || v.doctor === doctor) && v.start.startsWith(date),
  );
  const booked = visits.filter((v) => v.status === "BOOKED").length;
  return (
    <main className="wrap">
      <div className="stats">
        {["Booked", "Cancelled", admin ? "Demo changes" : "My visits"].map(
          (x, i) => (
            <div className="panel" key={x}>
              {x}
              <b>
                {
                  [
                    booked,
                    visits.length - booked,
                    admin ? history.length : visits.length,
                  ][i]
                }
              </b>
            </div>
          ),
        )}
      </div>
      <div className={admin ? "staff" : ""}>
        <section className="panel p-5">
          <div className="filters">
            {admin && (
              <select
                aria-label="Doctor"
                value={doctor}
                onChange={(e) => set(e.target.value)}
              >
                <option value="">All doctors</option>
                {ids.map((d) => (
                  <option key={d} value={d}>
                    {doctors[d].name}
                  </option>
                ))}
              </select>
            )}
            <input
              aria-label="Appointment date"
              type="date"
              value={date}
              onChange={(e) => day(e.target.value)}
            />
            <B
              variant="outline"
              onClick={() => {
                day("");
                set("");
              }}
            >
              Clear filters
            </B>
          </div>
          <table>
            <thead>
              <tr>
                {["Patient", "Doctor", "Date", "Time", "Status"].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id}>
                  <td>
                    {people[v.patient]}
                    {v.reason ? " (child)" : ""}
                  </td>
                  <td>{doctors[v.doctor as Doc].name}</td>
                  <td>{fmt(v.start.slice(0, 10), true)}</td>
                  <td>{v.start.slice(11)}</td>
                  <td>
                    <Status s={v.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="py-8 text-center">No matching appointments.</p>
          )}
        </section>
        {admin && (
          <aside className="panel p-6">
            <h2>Change history</h2>
            {history.length === 0 && (
              <p className="mt-3">Confirmed changes will appear here.</p>
            )}
            {history.map((h, i) => (
              <div key={i} className="log">
                <b>{h.action} by patient</b>
                <p>
                  {people[h.patient]} · {doctors[h.doctor].name}
                </p>
                {h.oldStart && fmt(h.oldStart, true)}
                {h.oldStart && h.newStart ? " → " : ""}
                {h.newStart && fmt(h.newStart, true)}
              </div>
            ))}
          </aside>
        )}
      </div>
    </main>
  );
}
type Action = (op: string, fields?: Record<string, string>) => void;
function Patient({
  data,
  act,
  busy,
  pending,
}: {
  data: State;
  act: Action;
  busy: boolean;
  pending: string;
}) {
  const [draft, set] = useState(""),
    [panel, tab] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const { visits, chat, today } = data;
  useEffect(() => {
    const el = thread.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [data.revision, busy, panel]);
  function send(text: string) {
    if (text.trim() && !busy) {
      act("chat", { text });
      set("");
      tab(false);
    }
  }
  const doc =
    ids.find((d) => pending.toLowerCase().includes(d)) ||
    (/dent/i.test(pending) ? "kashif" : (visits[0]?.doctor as Doc));
  const target = dates(pending, today).at(-1);
  const targetText =
    target && Number.isFinite(+dateOf(target))
      ? " on " + fmt(target)
      : " for available times";
  const suggestions = [
    "Book dentist Wednesday at 4",
    visits.length
      ? "Parson busy hoon, Friday kar do"
      : "Book Dr. Nadia on Friday at 11",
    "Doctor hours",
  ];
  return (
    <main className={"wrap patient " + (panel ? "showVisits" : "")}>
      <section className="panel chat">
        <div className="chathead">
          <div>
            <h2>Booking assistant</h2>
            <p>Nothing changes until you press Confirm.</p>
          </div>
          <span className="online">
            {data.ai ? "AI enabled" : "Local mode"}
          </span>
        </div>
        <div ref={thread} className="thread" aria-live="polite">
          {!chat.messages.length && !busy && (
            <div className="welcome">
              <span>
                <MessagesSquare size={28} />
              </span>
              <h2>Hi {people[data.user].split(" ")[0]}, how can I help?</h2>
              <p>
                Book, move or cancel an appointment in English or Roman Urdu.
              </p>
              <div className="directory">
                {ids.map((id) => (
                  <button
                    key={id}
                    onClick={() => set("Book " + doctors[id].name + " on ")}
                  >
                    <b>{doctors[id].name}</b>
                    <small>{doctors[id].field}</small>
                    <small>{doctors[id].hours}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
          {chat.messages.map(({ question, reply: r }, i) => {
            const active = i === chat.messages.length - 1 && !busy;
            const o = r.offer;
            return (
              <div key={i} className="exchange">
                <div className="bubble mine">
                  {/^\d{4}-.*T/.test(question) &&
                  Number.isFinite(Date.parse(question))
                    ? fmt(question)
                    : question}
                </div>
                {r.warning && (
                  <div className="text-amber-800 text-xs">{r.warning}</div>
                )}
                <div className={"bubble " + (r.success ? "success" : "")}>
                  {r.success && <Check size={17} className="inline mr-2" />}
                  {r.text}
                </div>
                {active && r.options && (
                  <div className="flex flex-wrap gap-2">
                    {r.options.map((t) => (
                      <B
                        key={t}
                        variant="outline"
                        size="sm"
                        onClick={() => send(t)}
                      >
                        {fmt(t, true)}
                      </B>
                    ))}
                  </div>
                )}
                {active && o && (
                  <div className="offer">
                    <span className="badge">
                      {o.action === "move"
                        ? "Confirm change"
                        : o.action === "cancel"
                          ? "Confirm cancellation"
                          : "Confirm booking"}
                    </span>
                    {o.old && o.action === "move" && (
                      <del>{fmt(o.old.start, true)}</del>
                    )}
                    <h3>{fmt(o.start, true)}</h3>
                    <p>
                      {doctors[o.doc].name} · {doctors[o.doc].field}
                    </p>
                    <div className="flex gap-2 mt-4">
                      <B onClick={() => act("confirm", { token: o.token })}>
                        Confirm
                      </B>
                      <B
                        variant="outline"
                        onClick={() => act("decline", { token: o.token })}
                      >
                        Cancel
                      </B>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {busy && (
            <div className="exchange">
              <div className="bubble mine">{pending}</div>
              <div role="status" className="bubble flex items-center gap-2">
                <LoaderCircle className="animate-spin shrink-0" size={18} />
                {pending === "Confirm"
                  ? "Rechecking the slot and saving your change…"
                  : pending === "Cancel"
                    ? "Discarding this request…"
                    : "Checking " +
                      (doc ? doctors[doc].name + "’s" : "the clinic’s") +
                      " schedule" +
                      targetText +
                      "…"}
              </div>
            </div>
          )}
        </div>
        <div className="composer">
          <div className="flex gap-2 overflow-x-auto pb-3">
            {suggestions.map((x) => (
              <B
                key={x}
                disabled={busy}
                variant="outline"
                className="shrink-0"
                size="sm"
                onClick={() => send(x)}
              >
                {x}
              </B>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <input
              aria-label="Message"
              maxLength={500}
              placeholder="Type your request…"
              value={draft}
              onChange={(e) => set(e.target.value)}
            />
            <B disabled={busy || !draft.trim()}>
              Send <Send size={15} />
            </B>
          </form>
        </div>
      </section>
      <aside className="visits">
        <div className="panel p-5">
          <h2>My appointments</h2>
          {!visits.length && <p className="py-6">No upcoming appointments.</p>}
          {visits.map((v) => {
            const d = doctors[v.doctor as Doc];
            return (
              <article key={v.id}>
                <Status s={v.status} />
                <b>{d.name}</b>
                <p>
                  {d.field}
                  {v.reason ? " · Child" : ""}
                </p>
                <strong className="flex items-center gap-2 mt-3">
                  <Clock3 size={15} />
                  {fmt(v.start, true)}
                </strong>
                <div className="flex gap-4 mt-3 text-teal-700 font-semibold">
                  {["Reschedule", "Cancel"].map((a) => (
                    <button
                      disabled={busy}
                      key={a}
                      onClick={() =>
                        send(
                          a +
                            " my appointment with " +
                            d.name +
                            " on " +
                            v.start.slice(0, 10),
                        )
                      }
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
        <div className="alert">
          <b className="flex items-center gap-2">
            <TriangleAlert size={16} />
            Emergency?
          </b>
          Call 1122 or go to the nearest emergency department now.
        </div>
      </aside>
      <nav>
        <B variant={panel ? "ghost" : "default"} onClick={() => tab(false)}>
          Chat
        </B>
        <B variant={!panel ? "ghost" : "default"} onClick={() => tab(true)}>
          My appointments
        </B>
      </nav>
    </main>
  );
}
export default function Home() {
  const [data, set] = useState<State>(),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [pending, show] = useState("");
  const lock = useRef(false);
  async function request(op = "get", fields: Record<string, string> = {}) {
    if (lock.current) return;
    lock.current = true;
    if (op !== "get") {
      wait(true);
      err("");
      show(fields.text || (op === "confirm" ? "Confirm" : "Cancel"));
    }
    try {
      const [res] = await Promise.all([
        fetch(
          "/api",
          op === "get"
            ? { cache: "no-store" }
            : {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  op,
                  user: data?.user,
                  revision: data?.revision,
                  ...fields,
                }),
              },
        ),
        new Promise((r) => setTimeout(r, op === "chat" ? 650 : 0)),
      ]);
      const body = await res.json();
      if (!res.ok) {
        if (res.status === 401 && op !== "login") location.reload();
        err(body.error);
        return;
      }
      set(body);
      if (op === "reset")
        err("Demo restored. Three appointments, no chats or changes.");
    } catch {
      err("Connection failed. Refresh to check the latest schedule.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  useEffect(() => {
    request();
  }, []);
  useEffect(() => {
    if (!data?.user || role(data.user) === "patient") return;
    const timer = setInterval(() => request(), 5000);
    return () => clearInterval(timer);
  }, [data?.user]);
  const user = data?.user;
  return (
    <>
      {error && (
        <button role="alert" className="toast" onClick={() => err("")}>
          {error} ×
        </button>
      )}
      {!data ? (
        <div className="grid place-items-center h-screen">
          <B onClick={() => location.reload()}>
            {error ? "Retry" : "Loading clinic…"}
          </B>
        </div>
      ) : !user ? (
        <Login
          busy={busy}
          day={data.today}
          submit={(email, password) => request("login", { email, password })}
        />
      ) : (
        <>
          <header>
            <Logo
              label={
                user === "reception" ? "ShifaCare · Reception" : "ShifaCare"
              }
            />
            <Today day={data.today} />
            <div className="flex items-center gap-3">
              {user === "reception" ? (
                <B
                  variant="outline"
                  disabled={busy}
                  className="text-red-800 reset"
                  onClick={() => {
                    if (
                      confirm(
                        "Restore the three demo appointments and erase all chats and changes?",
                      )
                    )
                      request("reset");
                  }}
                >
                  <RotateCcw size={15} />
                  Reset demo data
                </B>
              ) : (
                <b>{people[user]}</b>
              )}
              <B
                variant="outline"
                className="logout"
                disabled={busy}
                onClick={() => request("logout")}
              >
                Log out <LogOut size={15} />
              </B>
            </div>
          </header>
          {role(user) === "patient" ? (
            <Patient data={data} busy={busy} act={request} pending={pending} />
          ) : (
            <Staff data={data} />
          )}
        </>
      )}
    </>
  );
}
