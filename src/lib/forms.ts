import type { Playbook, Role } from "./content.ts";

/** REQ-SITE-004: the forms as Markdown files that a team can copy. */
export function markdownForms(book: Playbook): Record<string, string> {
  return {
    ...Object.fromEntries(book.roles.map((role) => [`scorecard-${role.id}.md`, scorecard(book, role)])),
    "levels.md": levels(book),
    "yearly-review.md": review(book),
    "monthly-update.md": MONTHLY,
    "first-90-days.md": ninetyDays(book),
  };
}

function scorecard(book: Playbook, role: Role): string {
  const parts = book.skills.map((skill) => {
    const must = role.mustHave.includes(skill.id) ? ", must-have" : "";
    return [
      `## ${skill.name} (bar: ${role.bar[skill.id]}${must})`,
      `**Ask:** ${skill.question}`,
      `**Then:** ${skill.followUp}`,
      skill.anchors.map((anchor, i) => `${i + 1}. ${anchor}`).join("\n"),
      "Score:\n\nWhat they said or did:",
    ].join("\n\n");
  });
  const rule = [
    "## Decision",
    "- Every score meets the bar: hire.",
    "- One gap of one point, not in a must-have skill: discuss.",
    "- Anything else: do not hire for this role.",
    "- A score with no written reason does not count. Never average the scores.",
  ].join("\n");
  return `${[`# Interview scorecard: ${role.name}`, "Fill this in alone, before you talk to the other interviewers.", ...parts, rule].join("\n\n")}\n`;
}

function levels(book: Playbook): string {
  const parts = book.skills.map((skill) => `## ${skill.name}\n\n${book.roles.map((role) => `- **${role.name}:** ${skill.levels[role.id]}`).join("\n")}`);
  return `${["# QA levels", "Describe work you have seen, not the person.", ...parts].join("\n\n")}\n`;
}

function review(book: Playbook): string {
  const parts = book.skills.map((skill) => `## ${skill.name}\n\nWork that shows it (with dates):\n\nLevel this work matches:`);
  return `${["# Yearly review", "Name:\n\nCurrent level:", ...parts, "## Next year\n\nOne skill to grow:\n\nThe work that will grow it:\n\nWhat I will do to help:", "## Their view\n\nWhat I missed or got wrong:"].join("\n\n")}\n`;
}

const MONTHLY = `# Quality update: <month>

**In one line:**

**Is it getting better or worse?** (two or three numbers, each with last month's)

**Biggest risk right now, and who it could hurt:**

**What I need from you, and by when:**

**What we stopped doing:**
`;

function ninetyDays(book: Playbook): string {
  const parts = book.phases.map((phase) => `## ${phase.days}: ${phase.title}\n\n${phase.do.map((item) => `- [ ] ${item}`).join("\n")}\n\n**Not yet:** ${phase.avoid}\n\n**Done when:** ${phase.done}`);
  return `${["# A new QA lead's first 90 days", ...parts].join("\n\n")}\n`;
}
