/** Days in the reports begin at midnight here. The report functions in the database use the same zone. */
const zone = "Europe/Tallinn";
const dayLength = 86_400_000;

/** Local date and time written as if they were UTC. */
function localClock(time: number) {
  return Date.parse(`${new Date(time).toLocaleString("sv-SE", { timeZone: zone }).replace(" ", "T")}Z`);
}

export function localDay(time: number) {
  return new Date(localClock(time)).toISOString().slice(0, 10);
}

export function shiftDay(day: string, days: number) {
  return new Date(Date.parse(day) + days * dayLength).toISOString().slice(0, 10);
}

/** The moment a local day begins. Clocks change at night, so the offset is taken close to midnight itself. */
export function dayStart(day: string) {
  const midnight = Date.parse(day);
  const close = midnight - (localClock(midnight) - midnight);
  return new Date(midnight - (localClock(close) - close));
}
