import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { playbookSchema, type Playbook } from "../src/lib/content.ts";

const read = (name: string): unknown => parse(readFileSync(new URL(`../playbook/${name}.yaml`, import.meta.url), "utf8"));

export function loadPlaybook(): Playbook {
  return playbookSchema.parse({
    skills: read("skills"),
    roles: read("roles"),
    practice: read("practice"),
    goals: read("goals"),
    phases: read("first-90-days"),
  });
}
