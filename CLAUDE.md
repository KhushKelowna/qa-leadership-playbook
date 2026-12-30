# qa-leadership-playbook

A public playbook for leading a QA team, built as a static site from `playbook/*.yaml`.

- `docs/requirements.md` holds the requirements. Update it first when behaviour changes, and use the IDs in test names.
- Content lives in `playbook/`. Pages are made in `src/lib/pages.ts`, forms in `src/lib/forms.ts`, browser code in `web/`.
- It is published in a real person's name. Never invent an experience, result or opinion for them. Ask.
- Nothing from any employer: no documents, levels, pay, people or names. Every example is made up and says so.
- Plain English. Describe work that someone can see, never personality.
- A number or a claim about research needs a link to a source that was read.
- Ask before changing the bars, the must-haves, the practice scores or the hiring rule.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run site` and `npm run check:site` must pass before a PR.
