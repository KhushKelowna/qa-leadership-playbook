# Requirements

## Content

- **REQ-SKILL-001** Six skills. Each has one main question, one follow-up, four score descriptions and a description for each of the four levels.
- **REQ-SKILL-002** Interviews, levels and reviews all read the same list in `playbook/skills.yaml`.
- **REQ-ROLE-001** Every role has a bar from 1 to 4 for every skill, and two must-have skills.
- **REQ-ROLE-002** From junior to senior, no bar goes down. The lead role is a different job, so it may be lower on technical skills.
- **REQ-PRAC-001** One made-up answer per skill, with its evidence marked. Together they use all four scores.
- **REQ-GOAL-001** Every example result has a starting value, a target, a source and a second measure to watch.
- **REQ-TEXT-001** All examples are made up and say so. Nothing describes a real person, team or employer.

## Hiring rule (`web/decide.js`)

- **REQ-HIRE-001** A score without a written reason does not count. Until all six count, there is no decision.
- **REQ-HIRE-002** Every score meets the bar: hire.
- **REQ-HIRE-003** One gap of one point, in a skill that is not a must-have: discuss.
- **REQ-HIRE-004** Anything else: do not hire for this role. Scores are never averaged.
- **REQ-HIRE-005** The page also names other roles whose bar the same scores meet.

## Site

- **REQ-SITE-001** Built from `playbook/` into static pages. No tracking, no network calls after loading.
- **REQ-SITE-002** Scorecard notes stay in the open page. They are never stored or sent.
- **REQ-SITE-003** Every page passes the automated accessibility checks and does not scroll sideways on a phone. A pass does not prove that a page is accessible.
- **REQ-SITE-004** Every form is also a Markdown file that a team can copy.
