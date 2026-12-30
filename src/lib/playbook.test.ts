import { describe, expect, it } from "vitest";
import { loadPlaybook } from "../../scripts/load.ts";
import { decide, otherRolesMet } from "../../web/decide.js";
import { ROLE_IDS, SKILL_IDS, evidenceParts } from "./content.ts";
import { markdownForms } from "./forms.ts";
import { esc, pages } from "./pages.ts";

const book = loadPlaybook();
const role = (id: string) => {
  const found = book.roles.find((r) => r.id === id);
  if (!found) throw new Error(id);
  return found;
};
/** Marks that meet the role's bar exactly, with changes. */
const marksFor = (id: string, change: Record<string, number> = {}) =>
  Object.fromEntries(SKILL_IDS.map((skill) => [skill, { score: role(id).bar[skill] + (change[skill] ?? 0), reason: "Seen in the work sample" }]));

describe("content", () => {
  it("REQ-SKILL-001, REQ-ROLE-001: has every skill and role once, in order", () => {
    expect(book.skills.map((s) => s.id)).toEqual([...SKILL_IDS]);
    expect(book.roles.map((r) => r.id)).toEqual([...ROLE_IDS]);
  });
  it("REQ-ROLE-002: no bar goes down from junior to senior", () => {
    for (const skill of SKILL_IDS) {
      expect(role("intermediate").bar[skill]).toBeGreaterThanOrEqual(role("junior").bar[skill]);
      expect(role("senior").bar[skill]).toBeGreaterThanOrEqual(role("intermediate").bar[skill]);
    }
  });
  it("REQ-PRAC-001: one answer per skill, evidence marked, all four scores used", () => {
    expect(book.practice.map((p) => p.skill)).toEqual([...SKILL_IDS]);
    expect(new Set(book.practice.map((p) => p.score)).size).toBe(4);
    for (const item of book.practice) {
      expect(evidenceParts(item.answer).some((part) => part.evidence), item.skill).toBe(true);
      expect(evidenceParts(item.answer).map((p) => p.text).join("")).not.toMatch(/\[\[|\]\]/);
    }
  });
});

describe("hiring rule", () => {
  it("REQ-HIRE-001: a score without a reason does not count", () => {
    const marks = { ...marksFor("senior"), team: { score: 4, reason: "  " } };
    expect(decide(role("senior"), marks)).toEqual({ outcome: "unfinished", missing: ["team"], gaps: [] });
    expect(decide(role("senior"), {}).missing).toEqual([...SKILL_IDS]);
  });
  it.each([...ROLE_IDS])("REQ-HIRE-002: meeting every bar is a hire (%s)", (id) => {
    expect(decide(role(id), marksFor(id)).outcome).toBe("hire");
  });
  it("REQ-HIRE-003: one gap of one point outside the must-haves is a discussion", () => {
    expect(decide(role("senior"), marksFor("senior", { ai: -1 }))).toEqual({ outcome: "discuss", missing: [], gaps: ["ai"] });
  });
  it.each([
    ["a must-have gap", { risk: -1 }],
    ["a gap of two", { ai: -2 }],
    ["two gaps", { ai: -1, team: -1 }],
    ["a gap hidden by strong scores", { ai: -2, automation: 1, investigation: 1, communication: 1, team: 1 }],
  ])("REQ-HIRE-004: %s is a no", (_name, change) => {
    expect(decide(role("senior"), marksFor("senior", change)).outcome).toBe("no");
  });
  it("REQ-HIRE-005: names other roles that the scores meet", () => {
    expect(otherRolesMet(book.roles, "senior", marksFor("senior", { risk: -1 }))).toEqual(["junior", "intermediate"]);
    expect(otherRolesMet(book.roles, "senior", marksFor("senior"))).not.toContain("lead");
  });
});

describe("site", () => {
  const files = { ...pages(book), ...Object.fromEntries(Object.entries(markdownForms(book)).map(([k, v]) => [`forms/${k}`, v])) };
  it("REQ-SITE-001: every local link leads to a page, a form or a section that exists", () => {
    for (const [name, html] of Object.entries(pages(book))) {
      for (const [, href = ""] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
        if (href.startsWith("https://")) continue;
        const [file, id] = href.split("#");
        const target = files[file || name];
        expect(target, `${name} links to ${href}`).toBeDefined();
        if (id) expect(target).toContain(`id="${id}"`);
      }
    }
  });
  it("REQ-SKILL-002: the scorecard, levels and review forms use the same skills", () => {
    for (const skill of book.skills) {
      for (const name of ["forms/scorecard-lead.md", "forms/levels.md", "forms/yearly-review.md", "index.html", "hiring.html", "levels.html"]) expect(files[name]).toContain(skill.name);
    }
  });
  it("escapes text", () => {
    expect(esc('<b a="1">&')).toBe("&lt;b a=&quot;1&quot;&gt;&amp;");
  });
});
