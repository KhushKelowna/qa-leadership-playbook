# QA leadership playbook

Hire, grow and review a QA team on the same six skills.

**[Open the playbook](https://khushkelowna.github.io/qa-leadership-playbook/)**

| Part | What you get |
| --- | --- |
| Hiring | Three stages, the questions, and a scorecard that decides by a fixed rule |
| Scoring practice | Six made-up answers to score, with the evidence highlighted afterwards |
| Levels | What each skill looks like from junior to lead, as work you can see |
| Goals and reviews | Goals with a starting number and a second number to watch, a review form, and a monthly update for leadership |
| First 90 days | A plan for a new QA lead, with a check for when each month is done |

## The idea

One list, in [`playbook/skills.yaml`](playbook/skills.yaml), feeds the interview, the levels and the review.
Change a skill there and every page and form changes with it.

The hiring rule is code, in [`web/decide.js`](web/decide.js), with tests. It never averages, so a strong
skill can't hide a weak one, and a score without a written reason doesn't count.

## Use it for your team

Edit the files in `playbook/`, then:

```sh
npm ci
npm test             # checks the content and the hiring rule
npm run site         # builds the pages and the Markdown forms into site/
npx playwright install chromium
npm run check:site   # accessibility, phone width and both tools, in a browser
```

## Limits

- The questions, score descriptions and bars are a starting point based on judgement. They have not been
  measured against how people did in the job.
- Every person, team and number in the examples is made up.
- It is not legal advice. Check the hiring rules where you are.

Drafted with [Claude Code](https://claude.com/claude-code). [Requirements](docs/requirements.md) · [MIT license](LICENSE)
