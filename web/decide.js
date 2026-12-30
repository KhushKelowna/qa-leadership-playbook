// The hiring rule. Used by the scorecard page and by the tests, so both always agree.

/**
 * @typedef {{ id: string, bar: Record<string, number>, mustHave: string[] }} Role
 * @typedef {Record<string, { score?: number, reason?: string }>} Marks
 * @typedef {{ outcome: "unfinished" | "hire" | "discuss" | "no", missing: string[], gaps: string[] }} Decision
 */

/** @param {{ score?: number, reason?: string } | undefined} mark */
const counts = (mark) => Boolean(mark && mark.score && mark.reason && mark.reason.trim());

/**
 * REQ-HIRE-001 to 004. There is no average: a strong skill never hides a weak one.
 * @param {Role} role
 * @param {Marks} marks
 * @returns {Decision}
 */
export function decide(role, marks) {
  const skills = Object.keys(role.bar);
  const missing = skills.filter((id) => !counts(marks[id]));
  const gaps = skills.filter((id) => counts(marks[id]) && marks[id].score < role.bar[id]);
  if (missing.length) return { outcome: "unfinished", missing, gaps };
  if (!gaps.length) return { outcome: "hire", missing, gaps };
  const [only] = gaps;
  const small = gaps.length === 1 && role.bar[only] - marks[only].score === 1 && !role.mustHave.includes(only);
  return { outcome: small ? "discuss" : "no", missing, gaps };
}

/**
 * REQ-HIRE-005. Other roles whose bar these marks meet in full.
 * @param {Role[]} roles
 * @param {string} chosen
 * @param {Marks} marks
 */
export function otherRolesMet(roles, chosen, marks) {
  return roles.filter((role) => role.id !== chosen && decide(role, marks).outcome === "hire").map((role) => role.id);
}
