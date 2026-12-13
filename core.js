"use strict";
const hhmm = (n) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(n % 60).padStart(2, "0");
function minutes(s) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))
    throw Error("Use a valid start and end time.");
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
}
function compare(date, weeks, duration, people) {
  const epoch = Date.parse(date + "T00:00:00Z");
  if (
    !Number.isFinite(epoch) ||
    new Date(epoch).toISOString().slice(0, 10) !== date ||
    date < "2000-01-01" ||
    date > "2099-01-01" ||
    !Number.isInteger(weeks) ||
    weeks < 1 ||
    weeks > 26 ||
    ![15, 30, 45, 60, 90].includes(duration) ||
    !people.length ||
    people.length > 8
  )
    throw Error(
      "Check the date (2000–2098), duration, zones (1–8) and weeks (1–26).",
    );
  const zones = people.map(({ zone, start, end }) => {
    const a = minutes(start),
      b = minutes(end);
    if (b <= a) throw Error("Each work window must end later on the same day.");
    let clock;
    try {
      clock = new Intl.DateTimeFormat("en-CA", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
    } catch {
      throw Error("Choose a recognized IANA time zone.");
    }
    const cache = new Map();
    function local(t) {
      if (cache.has(t)) return cache.get(t);
      const d = Object.fromEntries(
        clock.formatToParts(t).map((x) => [x.type, x.value]),
      );
      const day = Date.UTC(+d.year, +d.month - 1, +d.day);
      const value = {
        day,
        min: +d.hour * 60 + Number(d.minute),
        weekday: new Date(day).getUTCDay(),
      };
      cache.set(t, value);
      return value;
    }
    return (t) => {
      const s = local(t),
        e = local(t + duration * 60000);
      const delta = (s.day - Math.floor(t / 86400000) * 86400000) / 86400000;
      return {
        start: hhmm(s.min),
        end: hhmm(e.min),
        delta,
        ok:
          s.weekday > 0 &&
          s.weekday < 6 &&
          s.day === e.day &&
          s.min >= a &&
          e.min <= b &&
          e.min - s.min === duration,
      };
    };
  });
  return Array.from({ length: 48 }, (_, k) => {
    const misses = zones.map(() => 0);
    const rows = Array.from({ length: weeks }, (_, w) => {
      const t = epoch + (k * 30 + w * 10080) * 60000;
      const cells = zones.map((fn, j) => {
        const c = fn(t);
        if (!c.ok) misses[j]++;
        return c;
      });
      return { t, cells };
    });
    return {
      slot: k * 30,
      miss: misses.reduce((a, b) => a + b, 0),
      worst: Math.max(...misses),
      rows,
      all: rows.filter((r) => r.cells.every((c) => c.ok)).length,
    };
  });
}
function rank(options) {
  return [...options].sort(
    (a, b) =>
      b.all - a.all || a.worst - b.worst || a.miss - b.miss || a.slot - b.slot,
  )[0];
}
function calendar(choice, duration, id, now) {
  const fmt = (t) =>
    new Date(t)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Foldframe//Weekweft 1.0//EN",
    ...choice.rows.flatMap(({ t }, i) => [
      "BEGIN:VEVENT",
      `UID:${id}-${i}@weekweft.invalid`,
      "DTSTAMP:" + fmt(now),
      "DTSTART:" + fmt(t),
      "DTEND:" + fmt(t + duration * 60000),
      "SUMMARY:Team meeting",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
if (typeof module !== "undefined")
  module.exports = { compare, rank, calendar, minutes };
