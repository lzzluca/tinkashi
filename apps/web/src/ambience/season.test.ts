import { describe, expect, it } from "vitest";
import { isXmasTime, seasonOf, xmasDaysLeft } from "./season";

const at = (iso: string) => new Date(iso);

describe("seasonOf", () => {
  it.each([
    ["2026-11-30T12:00:00Z", "Europe/Rome", "autumn"],
    ["2026-11-30T12:00:00Z", "Australia/Sydney", "spring"],
    ["2026-12-01T12:00:00Z", "Europe/Rome", "winter"],
    ["2026-12-01T12:00:00Z", "Australia/Sydney", "summer"],
    ["2026-03-01T12:00:00Z", "Europe/Rome", "spring"],
    ["2026-05-31T12:00:00Z", "Europe/Rome", "spring"],
    ["2026-06-01T12:00:00Z", "Europe/Rome", "summer"],
    ["2026-08-31T12:00:00Z", "America/New_York", "summer"],
    ["2026-09-01T12:00:00Z", "Asia/Tokyo", "autumn"],
    ["2026-02-28T12:00:00Z", "Europe/Rome", "winter"],
    ["2026-06-15T12:00:00Z", "America/Argentina/Buenos_Aires", "winter"],
    ["2026-09-15T12:00:00Z", "Africa/Johannesburg", "spring"],
    ["2026-03-15T12:00:00Z", "Pacific/Auckland", "autumn"],
  ] as const)("%s in %s is %s", (iso, zone, season) => {
    expect(seasonOf(at(iso), zone)).toBe(season);
  });

  it("a season starts on the first of the month where the user is, not in UTC", () => {
    // 23:30 UTC on 31 May is already 1 June in Rome, and 22:30 UTC on 28 February is still February there.
    expect(seasonOf(at("2026-05-31T23:30:00Z"), "Europe/Rome")).toBe("summer");
    expect(seasonOf(at("2026-02-28T22:30:00Z"), "Europe/Rome")).toBe("winter");
    // 1 December in UTC is still 30 November in Los Angeles.
    expect(seasonOf(at("2026-12-01T03:00:00Z"), "America/Los_Angeles")).toBe("autumn");
  });

  it("a zone it does not know is northern, and so is one the browser cannot read", () => {
    expect(seasonOf(at("2026-11-30T12:00:00Z"), "Etc/UTC")).toBe("autumn");
    expect(seasonOf(at("2026-11-30T12:00:00Z"), "Nowhere/Atlantis")).toBe("autumn");
    expect(seasonOf(at("2026-11-30T12:00:00Z"), "")).toBe("autumn");
  });
});

describe("isXmasTime", () => {
  it.each([
    ["2026-11-30T12:00:00Z", "Europe/Rome", false],
    ["2026-12-01T12:00:00Z", "Europe/Rome", true],
    ["2026-12-25T12:00:00Z", "Australia/Sydney", true],
    ["2027-01-06T12:00:00Z", "Europe/Rome", true],
    ["2027-01-07T12:00:00Z", "Europe/Rome", false],
    ["2026-07-10T12:00:00Z", "Europe/Rome", false],
  ] as const)("%s in %s: %s", (iso, zone, xmas) => {
    expect(isXmasTime(at(iso), zone)).toBe(xmas);
  });

  it("starts and ends at midnight where the user is, not in UTC", () => {
    // 23:30 UTC on 30 November is already 1 December in Rome; 3:00 UTC on 1 December is still November in Los Angeles.
    expect(isXmasTime(at("2026-11-30T23:30:00Z"), "Europe/Rome")).toBe(true);
    expect(isXmasTime(at("2026-12-01T03:00:00Z"), "America/Los_Angeles")).toBe(false);
    // 23:30 UTC on 6 January is already the 7th in Rome.
    expect(isXmasTime(at("2027-01-06T23:30:00Z"), "Europe/Rome")).toBe(false);
  });
});

describe("xmasDaysLeft", () => {
  it.each([
    ["2026-11-30T12:00:00Z", null],
    ["2026-12-01T12:00:00Z", 36],
    ["2026-12-31T12:00:00Z", 6],
    ["2027-01-03T12:00:00Z", 3],
    ["2027-01-06T12:00:00Z", 0],
    ["2027-01-07T12:00:00Z", null],
  ] as const)("%s in Rome: %s", (iso, left) => {
    expect(xmasDaysLeft(at(iso), "Europe/Rome")).toBe(left);
  });
});
