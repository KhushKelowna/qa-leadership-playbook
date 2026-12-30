import { z } from "zod";

const text = z.string().min(1);
const score = z.number().int().min(1).max(4);
export const ROLE_IDS = ["junior", "intermediate", "senior", "lead"] as const;
export const SKILL_IDS = ["risk", "automation", "investigation", "ai", "communication", "team"] as const;
export const STAGES = ["work-sample", "structured"] as const;
const skillId = z.enum(SKILL_IDS);

const skill = z.strictObject({
  id: skillId,
  name: text,
  short: text,
  stage: z.enum(STAGES),
  question: text,
  followUp: text,
  anchors: z.tuple([text, text, text, text]),
  levels: z.strictObject({ junior: text, intermediate: text, senior: text, lead: text }),
});

const role = z.strictObject({
  id: z.enum(ROLE_IDS),
  name: text,
  summary: text,
  bar: z.record(skillId, score),
  mustHave: z.array(skillId).length(2),
});

const practice = z.strictObject({ skill: skillId, answer: text, score, why: text });

const result = z.strictObject({ goal: text, from: text, to: text, source: text, watch: text });
const goals = z.strictObject({
  rewrites: z.array(z.strictObject({ vague: text, better: text, why: text })).min(1),
  objectives: z.array(z.strictObject({ title: text, results: z.array(result).min(1) })).min(1),
});

const phase = z.strictObject({ id: text, days: text, title: text, do: z.array(text).min(1), avoid: text, done: text });

export const playbookSchema = z.strictObject({
  skills: z.array(skill),
  roles: z.array(role),
  practice: z.array(practice),
  goals,
  phases: z.array(phase),
});

export type Playbook = z.infer<typeof playbookSchema>;
export type Skill = z.infer<typeof skill>;
export type Role = z.infer<typeof role>;

/** Splits an answer into plain and evidence parts. [[...]] marks evidence. */
export function evidenceParts(answer: string): { text: string; evidence: boolean }[] {
  return answer
    .split(/(\[\[.+?\]\])/s)
    .filter((part) => part !== "")
    .map((part) => (part.startsWith("[[") ? { text: part.slice(2, -2), evidence: true } : { text: part, evidence: false }));
}
