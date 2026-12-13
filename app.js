let options = [],
  people = [],
  duration = 0,
  pick;
$("zones").innerHTML = ["UTC", ...Intl.supportedValuesOf("timeZone")]
  .map((z) => `<option value="${esc(z)}"></option>`)
  .join("");
function add(zone = "UTC") {
  if ($("people").children.length >= 8) return;
  const section = document.createElement("section");
  section.innerHTML = `<div class="row"><input aria-label="Time zone" value="${esc(zone)}" list="zones"><button aria-label="Remove zone">×</button></div><div class="two"><label>Start<input type="time" value="09:00"></label><label>End<input type="time" value="18:00"></label></div>`;
  section.querySelector("button").onclick = () => {
    section.remove();
    stale();
  };
  $("people").append(section);
}
function stale() {
  $("ics").disabled = true;
  $("slot").disabled = true;
  $("best").disabled = true;
  $("headline").textContent = "Recalculate to update";
  for (const id of ["table", "bars", "stats"]) $(id).replaceChildren();
}
function show(i) {
  pick = options[i];
  $("slot").value = i;
  $("headline").textContent = hhmm(i * 30) + " UTC each week";
  $("stats").innerHTML = stats({
    "Everyone fits": pick.all + " / " + pick.rows.length,
    "Outside windows": pick.miss,
    "Most misses per zone": pick.worst,
  });
  $("bars").innerHTML = options
    .map((o, k) => {
      const desc = hhmm(o.slot) + " UTC · " + o.all + " weeks fit everyone";
      return `<button aria-pressed="${k === i}" data-k="${k}" title="${desc}" aria-label="${desc}" style="height:${10 + 90 * (1 - o.miss / (o.rows.length * people.length))}%"></button>`;
    })
    .join("");
  $("table").innerHTML =
    `<table><thead><tr><th>UTC date</th>${people.map((p) => `<th>${esc(p.zone.split("/").at(-1).replaceAll("_", " "))}</th>`).join("")}</tr></thead><tbody>${pick.rows.map((r) => `<tr><td>${new Date(r.t).toISOString().slice(0, 10)}</td>${r.cells.map((c) => `<td class="${c.ok ? "good" : "bad"}">${c.ok ? "✓" : "!"} ${c.start}–${c.end} ${c.delta > 0 ? "+1" : c.delta || ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function run() {
  stale();
  try {
    people = [...$("people").children].map((section) => {
      const [zone, start, end] = [...section.querySelectorAll("input")].map(
        (el) => el.value.trim(),
      );
      return { zone, start, end };
    });
    duration = +$("duration").value;
    options = compare($("date").value, +$("weeks").value, duration, people);
    $("slot").innerHTML = options
      .map(
        (o, k) =>
          `<option value="${k}">${hhmm(o.slot)} · ${o.all} weeks fit</option>`,
      )
      .join("");
    $("ics").disabled = $("slot").disabled = $("best").disabled = false;
    show(rank(options).slot / 30);
    message();
  } catch (err) {
    message(err.message);
  }
}
$("bars").onclick = (e) => {
  if (e.target.dataset.k) show(+e.target.dataset.k);
};
$("slot").onchange = () => show(+$("slot").value);
$("best").onclick = () => show(rank(options).slot / 30);
$("go").onclick = run;
$("ics").onclick = () =>
  save(
    "meetings.ics",
    calendar(pick, duration, crypto.randomUUID(), Date.now()),
    "text/calendar",
  );
$("add").onclick = () => {
  add();
  stale();
};
for (const id of ["date", "duration", "weeks", "people"]) $(id).oninput = stale;
for (const z of ["America/New_York", "Europe/London", "Asia/Dubai"]) add(z);
run();
