import { add, dateOf } from "./clinic";
const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const aliases: Record<string, string> = {
  jumma: "fri",
  juma: "fri",
  peer: "mon",
  mangal: "tue",
  budh: "wed",
  jumerat: "thu",
  jumeraat: "thu",
  hafta: "sat",
  itwar: "sun",
};
export function dates(input: string, today: string) {
  const found: string[] = [];
  for (const [m] of input
    .toLowerCase()
    .replace(
      /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?) (\d{1,2})(?:st|nd|rd|th)?(?:,)?\b/g,
      "$2 $1",
    )
    .matchAll(
      /\b(?:\d{4}-\d\d-\d\d|\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?: \d{4})?|(?:the )?day after tomorrow|parso[nm]?|today|aaj|tomorrow|kal|yesterday|(?:next )?(?:mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?|jumma|juma|peer|mangal|budh|jumeraat|jumerat|hafta|itwar))\b/g,
    )) {
    if (/^\d{4}-/.test(m)) {
      found.push(m);
      continue;
    }
    if (/^\d/.test(m)) {
      const [, day, month, year] = m.match(/^(\d+)[a-z]* ([a-z]+)(?: (\d+))?/)!;
      found.push(
        [
          year || today.slice(0, 4),
          String(months.indexOf(month.slice(0, 3)) + 1).padStart(2, "0"),
          day.padStart(2, "0"),
        ].join("-"),
      );
      continue;
    }
    const word = m.replace("next ", "");
    const index = weekdays.indexOf(aliases[word] || word.slice(0, 3));
    const delta = (index - dateOf(today).getUTCDay() + 7) % 7;
    found.push(
      add(
        today,
        index >= 0
          ? delta || (m.startsWith("next") ? 7 : 0)
          : /after tomorrow|parso/.test(m)
            ? 2
            : /kal|tomorrow/.test(m)
              ? 1
              : m === "yesterday"
                ? -1
                : 0,
      ),
    );
  }
  return found;
}
