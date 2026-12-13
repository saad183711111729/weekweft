const { compare, rank, calendar } = require("./core"),
  test = require("node:test"),
  a = require("node:assert/strict");
const zone = (zone, start = "09:00", end = "17:00") => ({ zone, start, end });
const x = compare("2025-03-03", 5, 30, [
  zone("America/New_York"),
  zone("Europe/London"),
]);
test("US moves before UK", () =>
  a.deepEqual(
    x[28].rows.map((r) => r.cells.map((c) => c.start)),
    [
      ["09:00", "14:00"],
      ["10:00", "14:00"],
      ["10:00", "14:00"],
      ["10:00", "14:00"],
      ["10:00", "15:00"],
    ],
  ));
test("earliest shared window", () => a.equal(rank(x).slot, 840));
test("quarter hour offset", () =>
  a.equal(
    compare("2025-05-01", 1, 30, [zone("Asia/Kathmandu")])[0].rows[0].cells[0]
      .start,
    "05:45",
  ));
test("previous local day and weekend", () => {
  const c = compare("2025-03-03", 1, 30, [zone("America/Los_Angeles")])[0]
    .rows[0].cells[0];
  a.equal(c.delta, -1);
  a.equal(c.ok, false);
});
test("invalid date or zone", () => {
  a.throws(() => compare("2025-02-30", 2, 30, [zone("UTC")]));
  a.throws(() => compare("2025-02-25", 2, 30, [zone("invalid")]));
});
test("one UTC event per occurrence", () => {
  const text = calendar(x[28], 30, "example", 0);
  a.match(text, /DTEND:20250303T143000Z\r\n/);
  a.equal(text.split("BEGIN:VEVENT").length, 6);
});
