import { evidenceParts, type Playbook } from "./content.ts";

export const esc = (value: string): string => value.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

const NAV = [
  ["index.html", "Overview"],
  ["hiring.html", "Hiring"],
  ["levels.html", "Levels"],
  ["goals.html", "Goals and reviews"],
  ["first-90-days.html", "First 90 days"],
] as const;
const REPO = "https://github.com/KhushKelowna/qa-leadership-playbook";

function layout(file: string, title: string, description: string, body: string, script = ""): string {
  const nav = NAV.map(([href, label]) => `<a href="${href}"${href === file ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="icon.svg">
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header><nav aria-label="Pages">${nav}</nav></header>
<main id="main">
${body}
</main>
<footer>
<p>By Khushmeetpal Singh, a QA lead who hires QA engineers, reviews them every year, sets their goals and reports progress to leadership. Drafted with Claude Code.</p>
<p>Every person, team and number in the examples is made up. Nothing here describes a real employer.</p>
<p><a href="${REPO}">Source and forms on GitHub</a><a href="https://khushkelowna.github.io/">More projects</a></p>
</footer>
${script}
</body>
</html>
`;
}

const band = (body: string, className = "", id = ""): string => `<section class="band ${className}"${id ? ` id="${id}"` : ""}>${body}</section>`;
const list = (items: string[]): string => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
const form = (file: string, label: string): string => `<a class="file" href="forms/${file}" download>${label}</a>`;

export function pages(book: Playbook): Record<string, string> {
  return {
    "index.html": home(book),
    "hiring.html": hiring(book),
    "levels.html": levels(book),
    "goals.html": goals(book),
    "first-90-days.html": ninetyDays(book),
  };
}

function bars(book: Playbook): string {
  const head = book.roles.map((role) => `<th scope="col">${esc(role.name.replace(" QA engineer", "").replace("QA lead", "Lead"))}</th>`).join("");
  const rows = book.skills
    .map((skill) => {
      const cells = book.roles
        .map((role) => {
          const bar = role.bar[skill.id];
          const must = role.mustHave.includes(skill.id);
          const pips = [1, 2, 3, 4].map((n) => `<i${n <= bar ? ' class="on"' : ""}></i>`).join("");
          return `<td${must ? ' class="must"' : ""}><span class="pips" aria-hidden="true">${pips}</span><span class="sr">${bar} of 4${must ? ", must-have" : ""}</span></td>`;
        })
        .join("");
      return `<tr><th scope="row">${esc(skill.name)}</th>${cells}</tr>`;
    })
    .join("");
  return `<table class="bars"><caption>The score each role needs, out of 4. A highlighted cell is a must-have.</caption><thead><tr><td></td>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

function practice(book: Playbook): string {
  return book.practice
    .map((item, i) => {
      const skill = book.skills.find((s) => s.id === item.skill);
      if (!skill) throw new Error(`No skill ${item.skill}`);
      const answer = evidenceParts(item.answer)
        .map((part) => (part.evidence ? `<mark>${esc(part.text)}</mark>` : esc(part.text)))
        .join("");
      const options = skill.anchors.map((anchor, n) => `<button type="button" data-score="${n + 1}" aria-pressed="false"><b>${n + 1}</b><span>${esc(anchor)}</span></button>`).join("");
      return `<article class="try" data-answer="${item.score}">
<h3>${i + 1} of ${book.practice.length}: ${esc(skill.name)}</h3>
<p class="ask">${esc(skill.question)}</p>
<blockquote>${answer}</blockquote>
<div class="options" role="group" aria-label="Your score">${options}</div>
<div class="reveal" role="status"><p><strong class="verdict">The playbook gives this a ${item.score}.</strong> ${esc(item.why)}</p><p>Ask next: ${esc(skill.followUp)}</p></div>
</article>`;
    })
    .join("\n");
}

function home(book: Playbook): string {
  const body = [
    band(
      `<h1>Hire, grow and review a QA team on the same six skills</h1>
<p>It is easy to interview for one set of things, promote for another and review a third. This playbook uses one short list for all of it.</p>
<p class="go"><a class="button" href="#practice">Try scoring an answer</a><a href="hiring.html#scorecard">Score a candidate</a></p>`,
      "hero",
    ),
    band(`<h2>The six skills</h2>
<div class="split"><dl class="skills">${book.skills.map((s) => `<div><dt>${esc(s.name)}</dt><dd>${esc(s.short)}</dd></div>`).join("")}</dl>${bars(book)}</div>
<p>A lead is not a senior engineer with more points. The bar drops on hands-on skills and rises on people and communication.</p>`),
    band(
      `<h2>Can you tell a good answer from a confident one?</h2>
<p>Six made-up interview answers. Pick the score you would give, and the words that count as evidence light up.</p>
<div id="tries">${practice(book)}</div>
<div class="step" hidden><button type="button" id="next">Next answer</button><p id="tally" role="status"></p></div>`,
      "tint",
      "practice",
    ),
    band(`<h2>What is in the playbook</h2>
<div class="doors">
<div><h3><a href="hiring.html">Hiring</a></h3><p>Three stages, the questions, a scorecard that decides by a fixed rule, and what not to ask.</p></div>
<div><h3><a href="levels.html">Levels</a></h3><p>What each skill looks like from junior to lead, described as work you can see.</p></div>
<div><h3><a href="goals.html">Goals and reviews</a></h3><p>Goals that can't be gamed quietly, a review with no surprises, and a one-page update for leadership.</p></div>
<div><h3><a href="first-90-days.html">First 90 days</a></h3><p>A plan for someone new to leading a QA team, with a test for when each month is done.</p></div>
</div>`),
  ].join("\n");
  return layout("index.html", "QA leadership playbook", "Hire, grow and review a QA team on the same six skills. Scorecards, levels, goals and a 90-day plan.", body, '<script type="module" src="practice.js"></script>');
}

function hiring(book: Playbook): string {
  const names = (stage: string): string => book.skills.filter((s) => s.stage === stage).map((s) => `“${esc(s.name)}”`).join(", ");
  const roles = book.roles.map((role) => `<option value="${role.id}"${role.id === "senior" ? " selected" : ""}>${esc(role.name)}</option>`).join("");
  const fields = book.skills
    .map(
      (skill) => `<fieldset data-skill="${skill.id}"><legend>${esc(skill.name)} <span class="bar"></span></legend>
<p><strong>Ask:</strong> ${esc(skill.question)}</p><p><strong>Then:</strong> ${esc(skill.followUp)}</p>
<div class="radios">${skill.anchors.map((a, n) => `<label><input type="radio" name="${skill.id}" value="${n + 1}"><b>${n + 1}</b><span>${esc(a)}</span></label>`).join("")}</div>
<label class="reason">What did they say or do?<textarea name="${skill.id}-reason" rows="2"></textarea></label></fieldset>`,
    )
    .join("\n");
  const body = [
    band(`<h1>Hiring</h1><p>Ask every candidate the same questions, score alone, and let a rule that was agreed beforehand make the first call.</p>`, "hero small"),
    band(`<h2>Three stages, about two and a half hours</h2>
<ol class="stages">
<li><h3>First call, 30 minutes</h3><p>Explain the job honestly, including the dull parts. Check the basics of the role and answer their questions. No score.</p></li>
<li><h3>Work sample, 60 minutes</h3><p>Give everyone the same small made-up feature with bugs in it. They explore for 30 minutes, then talk you through it. AI tools are allowed, and they explain what they kept and what they threw away. Scores ${names("work-sample")}.</p></li>
<li><h3>Structured interview, 60 minutes</h3><p>The same questions in the same order for everyone, each with its follow-up. Scores ${names("structured")}.</p></li>
</ol>
<p>Then each interviewer writes their scores before anyone speaks. The first opinion said aloud tends to pull the others toward it.</p>`),
    band(
      `<h2>Scorecard</h2>
<p>A score needs a written reason, or it doesn't count. Your notes stay on this page: they are not saved or sent, and closing the page clears them.</p>
<form id="card"><label class="role">Role<select id="role">${roles}</select></label>
${fields}
<div class="result" role="status" id="result"></div>
<div class="act"><button type="button" id="copy">Copy as text</button><button type="button" id="example">Fill in a made-up example</button><button type="reset">Clear</button></div></form>
<p class="files">Blank copies: ${book.roles.map((role) => form(`scorecard-${role.id}.md`, role.name)).join("")}</p>`,
      "tint",
      "scorecard",
    ),
    band(`<h2>The decision rule</h2>
${list([
  "<strong>Hire</strong> when every score meets the bar for the role.",
  "<strong>Discuss</strong> when there is one gap, of one point, in a skill that is not a must-have. Write down how the team would close it.",
  "<strong>Don't hire for this role</strong> in every other case. The page also says if the scores fit a different role.",
])}
<p>There is no average, because a brilliant automation score would hide someone who can't tell you bad news.</p>
<h3>Why so strict about structure?</h3>
<p>In a large 2022 review of hiring research, structured interviews were the best single predictor of job performance, at .42, where 0 is no better than chance and 1 is perfect. Job knowledge tests came close at .40, and work samples were at .33. No method is close to perfect, which is a good reason to combine two. <a href="https://www.siop.org/tip-article/is-cognitive-ability-the-best-predictor-of-job-performance">Read the summary</a>.</p>`),
    band(`<h2>Keep it fair</h2>
${list([
  "Ask only about the work. Age, family, health, religion and where someone is from are not part of it.",
  "If you need to know about availability, ask that: “Can you be on call one week in six?”",
  "Offer changes to the format to everyone, such as questions in advance or more time.",
  "Don't score nerves, accent or whether you would enjoy lunch with them.",
  "Tell people no within a week, and offer one useful thing they can act on.",
])}
<p>In British Columbia, the law protects candidates from discrimination on these and other grounds. <a href="https://www.sfu.ca/humanrights/educational-guides/discrimination-in-the-hiring-process/">Simon Fraser University's guide</a> lists them. This page is not legal advice, so check the rules where you hire.</p>`),
  ].join("\n");
  const data = JSON.stringify({ roles: book.roles, skills: book.skills.map(({ id, name }) => ({ id, name })) }).replace(/</g, "\\u003c");
  return layout("hiring.html", "Hiring: QA leadership playbook", "A structured QA interview with questions, score descriptions and a fixed decision rule.", body, `<script type="application/json" id="data">${data}</script>\n<script type="module" src="scorecard.js"></script>`);
}

function levels(book: Playbook): string {
  const rows = book.skills
    .map((skill) => `<section class="level"><h2>${esc(skill.name)}</h2><dl>${book.roles.map((role) => `<div><dt>${esc(role.name)}</dt><dd>${esc(skill.levels[role.id])}</dd></div>`).join("")}</dl></section>`)
    .join("\n");
  const body = [
    band(`<h1>Levels</h1><p>What each skill looks like at each level. Every line describes work that someone else could see, so two people can agree on it.</p>`, "hero small"),
    band(`<div class="roles">${book.roles.map((r) => `<div><h2>${esc(r.name)}</h2><p>${esc(r.summary)}</p></div>`).join("")}</div>`),
    band(`${rows}<p class="files">${form("levels.md", "Levels as Markdown")}</p>`, "tint"),
    band(`<h2>How to use them</h2>
${list([
  "<strong>Promote for work already done.</strong> Someone is ready when most of their work has matched the next level for a few months, not once.",
  "<strong>Years are not a level.</strong> Time in a job explains a level, but it never proves one.",
  "<strong>Senior and lead are different jobs.</strong> Moving into leading people should be a choice, and moving back should not be a failure.",
  "<strong>Share the page.</strong> Everyone should be able to read what is expected of them, and of the level above.",
])}`),
  ].join("\n");
  return layout("levels.html", "Levels: QA leadership playbook", "What six QA skills look like from junior to lead.", body);
}

function goals(book: Playbook): string {
  const rewrites = book.goals.rewrites.map((r) => `<div class="rewrite"><p><s>${esc(r.vague)}</s></p><p class="better"><mark>${esc(r.better)}</mark></p><p>${esc(r.why)}</p></div>`).join("");
  const objectives = book.goals.objectives
    .map(
      (o) => `<h3>${esc(o.title)}</h3><ul class="results">${o.results.map((r) => `<li><p class="goal">${esc(r.goal)}</p><p class="move"><span class="sr">From </span>${esc(r.from)} <span aria-hidden="true">→</span><span class="sr">to</span> <strong>${esc(r.to)}</strong></p><p class="how">From: ${esc(r.source)}<br>Also watch: ${esc(r.watch)}</p></li>`).join("")}</ul>`,
    )
    .join("");
  const body = [
    band(`<h1>Goals and reviews</h1><p>Goals say where the team is going. Reviews say how each person is doing. Keep them apart, or people will only agree to goals they can't miss.</p>`, "hero small"),
    band(`<h2>From vague to useful</h2><div class="rewrites">${rewrites}</div>`),
    band(
      `<h2>An example quarter</h2><p>Each result has a starting number, a source and a second number to watch. The second number is there because any target can be met the wrong way: a team can reach 2% unreliable tests by deleting the hard ones.</p>${objectives}
<p>For how often and how safely a team releases, the <a href="https://dora.dev/guides/dora-metrics/">DORA measures</a> are a good start. DORA also warns against turning them into targets or comparing very different teams with them. The <a href="https://khushkelowna.github.io/quality-scorecard/">quality scorecard</a> shows goals like these tracked every week with real data.</p>`,
      "tint",
    ),
    band(`<h2>A review with no surprises</h2>
${list([
  "<strong>Keep notes all year.</strong> Two lines a month per person, about work you saw. Otherwise the review covers only the last six weeks.",
  "<strong>Use the six skills.</strong> For each, write down the work, then the level that it matches.",
  "<strong>Never rank people by bugs found, tests written or hours.</strong> People will give you more of whatever you count.",
  "<strong>Say hard things when they happen.</strong> If someone first hears it in the review, that is the lead's mistake.",
  "<strong>End with one skill to grow</strong> and the actual work that will grow it.",
  "<strong>Ask what you got wrong</strong>, and write down the answer.",
])}
<h3>When someone's work is below their level</h3>
<p>Talk to them that week. Describe one piece of work and what the level asks for, and ask what is in the way before you guess. Agree on what better looks like, what help they get and when you will look again. Bring in HR early if it may become formal.</p>
<p class="files">${form("yearly-review.md", "Review form")}</p>`),
    band(
      `<h2>One page a month for leadership</h2>
<p>Leaders need to know whether to worry and what to decide. A made-up example:</p>
<div class="memo"><h3>Quality update: October</h3>
<p><strong>In one line:</strong> Releases are safer than last month, but one risk needs a decision.</p>
<p><strong>Better or worse?</strong> Customers reported 3 bugs, down from 5. One of 8 releases needed an urgent fix, down from 2 of 7.</p>
<p><strong>Biggest risk:</strong> Only one person can test refunds. If they are away, we would release refund changes with little testing.</p>
<p><strong>What I need:</strong> Two weeks for a second person to learn refunds, by November 15. The new report page would move back by a week.</p>
<p><strong>What we stopped:</strong> The weekly manual check of old browsers. It had found nothing in six months.</p></div>
<p class="files">${form("monthly-update.md", "Blank update")}</p>`,
      "tint",
    ),
  ].join("\n");
  return layout("goals.html", "Goals and reviews: QA leadership playbook", "QA goals with starting numbers, a review with no surprises and a monthly update for leadership.", body);
}

function ninetyDays(book: Playbook): string {
  const phases = book.phases
    .map((p, i) => band(`<p class="days">${esc(p.days)}</p><h2>${esc(p.title)}</h2>${list(p.do.map(esc))}<div class="ends"><p><strong>Not yet:</strong> ${esc(p.avoid)}</p><p><strong>Done when:</strong> <mark>${esc(p.done)}</mark></p></div>`, i % 2 ? "tint" : ""))
    .join("\n");
  const body = [
    band(`<h1>A new lead's first 90 days</h1><p>For anyone who has just started leading a QA team. Each month ends with something you can check, not a feeling.</p>`, "hero small"),
    phases,
    band(`<h2>Signs that it is going wrong</h2>${list([
      "You are the only person who can say whether a release is safe.",
      "People bring you problems that they could have solved, and you solve them.",
      "Your updates to leadership have been good news three months in a row.",
      "You haven't changed your mind about anything on your first page.",
    ])}<p class="files">${form("first-90-days.md", "The plan as a checklist")}</p>`, "tint"),
  ].join("\n");
  return layout("first-90-days.html", "First 90 days: QA leadership playbook", "A 90-day plan for a new QA lead, with a check for when each month is done.", body);
}
