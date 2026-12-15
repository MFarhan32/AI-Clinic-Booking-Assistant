export const doctors = {
  nadia: {
    name: "Dr. Nadia Rehman",
    field: "General Physician",
    days: [1, 2, 3, 4, 5],
    open: 10,
    hours: "Mon–Fri · 10:00–13:00",
  },
  kashif: {
    name: "Dr. Kashif Mir",
    field: "Dentist",
    days: [1, 3, 5],
    open: 15,
    hours: "Mon, Wed, Fri · 15:00–18:00",
  },
  amna: {
    name: "Dr. Amna Farooq",
    field: "Paediatrician",
    days: [2, 4],
    open: 11,
    hours: "Tue, Thu · 11:00–14:00",
  },
};
export type Doc = keyof typeof doctors;
export const ids = Object.keys(doctors) as Doc[];
export const people: Record<string, string> = {
  bilal: "Bilal Hassan",
  usama: "Usama Tariq",
  rabia: "Rabia Anwar",
  hira: "Hira Siddiqui",
  reception: "Reception",
  ...Object.fromEntries(ids.map((d) => [d, doctors[d].name])),
};
export const role = (id: string) =>
  id === "reception"
    ? "reception"
    : ids.includes(id as Doc)
      ? "doctor"
      : "patient";
export const dateOf = (day: string) =>
  new Date(day.slice(0, 10) + "T00:00:00Z");
export const add = (day: string, n: number) =>
  new Date(+dateOf(day) + 86400000 * n).toISOString().slice(0, 10);
export function fmt(start: string, short = false) {
  const type = short ? "short" : "long";
  const date = dateOf(start)
    .toLocaleDateString("en-GB", {
      timeZone: "UTC",
      weekday: type,
      month: type,
      day: "numeric",
      year: "numeric",
    })
    .replace(",", "");
  return (
    date + (start.length > 10 ? (short ? ", " : " at ") + start.slice(11) : "")
  );
}
export const slots = (d: Doc, day: string) =>
  doctors[d].days.includes(dateOf(day).getUTCDay())
    ? Array.from(
        { length: 6 },
        (_, i) =>
          day +
          "T" +
          (doctors[d].open + Math.floor(i / 2)) +
          (i % 2 ? ":30" : ":00"),
      )
    : [];
export type Visit = {
  id: string;
  patient: string;
  doctor: string;
  start: string;
  status: string;
  reason: string;
  version: number;
};
export type Plan = {
  action: "book" | "move" | "cancel";
  doc?: Doc;
  day?: string;
  time?: string;
  old?: Visit;
};
export type Offer = Plan & { doc: Doc; start: string; token: string };
export type Reply = {
  text: string;
  options?: string[];
  offer?: Offer;
  success?: boolean;
  warning?: string;
};
export type Conversation = {
  messages: { question: string; reply: Reply }[];
  plan?: Plan;
};
export type State = {
  user: string;
  today: string;
  visits: Visit[];
  history: {
    patient: string;
    doctor: Doc;
    action: string;
    oldStart: string | null;
    newStart: string | null;
    time: string;
  }[];
  chat: Conversation;
  revision: string;
  ai: boolean;
};
