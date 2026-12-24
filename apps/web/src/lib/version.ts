/**
 * A row's version is its `updatedAt`, as the server wrote it: Postgres' own
 * text ("2026-12-02 10:00:01.25+00", the fraction as long as it needs to be)
 * or ISO. Two versions are compared as instants, to the microsecond: as texts
 * they sort wrongly across a change of offset.
 */
const STAMP = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d):(\d\d)(?:\.(\d{1,6}))?(Z|[+-]\d\d(?::?(\d\d))?)?)?$/;

/** Microseconds since 1970, or null for a text that is no timestamp. */
function instant(stamp: string): number | null {
  const found = STAMP.exec(stamp);
  if (!found) return null;
  const [, year, month, day, hour = "0", minute = "0", second = "0", fraction = "", zone = "Z", zoneMinutes = "0"] = found;
  const offset = zone === "Z" ? 0 : Math.sign(Number(`${zone[0]}1`)) * (Number(zone.slice(1, 3)) * 60 + Number(zoneMinutes));
  const ms = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute) - offset, Number(second));
  return ms * 1000 + Number(fraction.padEnd(6, "0"));
}

/** Whether version `a` is from before version `b`. A text that is no timestamp is never older: what arrives wins. */
export function isOlder(a: string, b: string): boolean {
  const [before, after] = [instant(a), instant(b)];
  return before !== null && after !== null && before < after;
}
