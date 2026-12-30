import { decide, otherRolesMet } from "./decide.js";

const { roles, skills } = JSON.parse(document.querySelector("#data").textContent);
const form = document.querySelector("#card");
const select = document.querySelector("#role");
const result = document.querySelector("#result");
const copy = document.querySelector("#copy");
const nameOf = Object.fromEntries(skills.map((skill) => [skill.id, skill.name]));
const HEADINGS = { hire: "Hire", discuss: "Discuss", no: "Don't hire for this role" };

const EXAMPLE = {
  risk: [3, "Tested refund amounts first because paying out too much was the worst case. Skipped old browsers and said why."],
  automation: [3, "Deleted 40 browser tests that repeated API checks, and explained which ones were worth keeping."],
  investigation: [4, "Compared working and failing sign-ups, found the plus sign, then found two more places with the same bug."],
  ai: [3, "Caught an AI-written test that passed with the feature switched off. Now breaks the code once to check each new test."],
  communication: [3, "Told the product owner the worst case and gave two choices, one day before release."],
  team: [3, "Taught a new tester to write API tests. They now do it alone."],
};

const chosen = () => roles.find((role) => role.id === select.value);
const marks = () => Object.fromEntries(skills.map(({ id }) => [id, {
  score: Number(form.elements[id].value) || undefined,
  reason: form.elements[`${id}-reason`].value,
}]));
const names = (ids) => ids.map((id) => nameOf[id]).join(", ");

function summary() {
  const role = chosen();
  const given = marks();
  const { outcome, missing, gaps } = decide(role, given);
  if (outcome === "unfinished") {
    return ["No decision yet", `${skills.length - missing.length} of ${skills.length} skills have a score and a reason. Still needed: ${names(missing)}.`];
  }
  const lines = [];
  if (outcome === "hire") lines.push(`Every score meets the bar for ${role.name}.`);
  else lines.push(`Below the bar: ${gaps.map((id) => `${nameOf[id]} (${given[id].score}, needs ${role.bar[id]}${role.mustHave.includes(id) ? ", must-have" : ""})`).join(", ")}.`);
  if (outcome === "discuss") lines.push("One small gap. Write down who would close it, and how.");
  const others = otherRolesMet(roles, role.id, given).map((id) => roles.find((r) => r.id === id).name);
  if (outcome !== "hire" && others.length) lines.push(`These scores do meet the bar for: ${others.join(", ")}.`);
  return [HEADINGS[outcome], lines.join(" ")];
}

function render() {
  const role = chosen();
  for (const field of form.querySelectorAll("fieldset")) {
    const id = field.dataset.skill;
    field.querySelector(".bar").textContent = `Bar: ${role.bar[id]}${role.mustHave.includes(id) ? ", must-have" : ""}`;
  }
  const [heading, detail] = summary();
  const strong = document.createElement("strong");
  strong.textContent = heading;
  const p = document.createElement("p");
  p.textContent = detail;
  result.dataset.outcome = decide(role, marks()).outcome;
  result.replaceChildren(strong, p);
  copy.textContent = "Copy as text";
}

form.addEventListener("input", render);
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("reset", () => {
  const role = select.value;
  setTimeout(() => { select.value = role; render(); });
});
document.querySelector("#example").addEventListener("click", () => {
  for (const [id, [score, reason]] of Object.entries(EXAMPLE)) {
    form.elements[id].value = String(score);
    form.elements[`${id}-reason`].value = reason;
  }
  render();
  result.scrollIntoView({ block: "nearest" });
});
copy.addEventListener("click", async () => {
  const given = marks();
  const rows = skills.map(({ id, name }) => `${name}: ${given[id].score ?? "no score"}. ${given[id].reason.trim()}`);
  try {
    await navigator.clipboard.writeText([`Scorecard: ${chosen().name}`, ...rows, summary().join(": ")].join("\n"));
    copy.textContent = "Copied";
  } catch {
    copy.textContent = "Couldn't copy";
  }
});

render();
