/** The season of a day where the user is (docs/proposals-design-docs/28-vibe.md, "A wallpaper and a season"). Pure: the caller reads the clock and the zone. */

import { SEASONS, type Season } from "@ink/shared";

export { SEASONS, type Season };

/** Zones south of the tropics, where the seasons are the other way round. A zone not listed is northern: a wrong guess is fixed by choosing the season by hand. */
const SOUTHERN_ZONES: readonly string[] = [
  "Australia/",
  "Antarctica/",
  "Pacific/Auckland",
  "Pacific/Chatham",
  "America/Argentina/",
  "America/Buenos_Aires",
  "America/Sao_Paulo",
  "America/Montevideo",
  "America/Asuncion",
  "America/Santiago",
  "America/Punta_Arenas",
  "Atlantic/Stanley",
  "Africa/Johannesburg",
  "Africa/Maseru",
  "Africa/Mbabane",
  "Africa/Gaborone",
  "Africa/Windhoek",
  "Africa/Maputo",
  "Africa/Harare",
];

const OPPOSITE: Record<Season, Season> = { spring: "autumn", summer: "winter", autumn: "spring", winter: "summer" };

/** The month (1 to 12) and the day of `date` in `timeZone`; in UTC when the zone is not one the runtime knows. */
function dayIn(date: Date, timeZone: string): { month: number; day: number } {
  const read = (zone: string) => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, month: "numeric", day: "numeric" }).formatToParts(date);
    const part = (type: "month" | "day") => Number(parts.find((p) => p.type === type)?.value);
    return { month: part("month"), day: part("day") };
  };
  try {
    return read(timeZone);
  } catch (error) {
    if (error instanceof RangeError) return read("UTC");
    throw error;
  }
}

/** Northern seasons start on the first of March, June, September and December. */
function northernSeason(month: number): Season {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

export function seasonOf(date: Date, timeZone: string): Season {
  const northern = northernSeason(dayIn(date, timeZone).month);
  return SOUTHERN_ZONES.some((zone) => timeZone.startsWith(zone)) ? OPPOSITE[northern] : northern;
}

/** Whether the Xmas wallpaper is offered on this day where the user is: from the 1st of December to the 6th of January, both included (issue #343). */
export function isXmasTime(date: Date, timeZone: string): boolean {
  return xmasDaysLeft(date, timeZone) !== null;
}

/** How many days after this one Xmas is still offered: 36 on the 1st of December, 0 on the 6th of January, null outside its days. */
export function xmasDaysLeft(date: Date, timeZone: string): number | null {
  const { month, day } = dayIn(date, timeZone);
  if (month === 12) return 31 - day + 6;
  return month === 1 && day <= 6 ? 6 - day : null;
}
