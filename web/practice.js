const tries = [...document.querySelectorAll(".try")];
const step = document.querySelector(".step");
const next = document.querySelector("#next");
const tally = document.querySelector("#tally");
let current = 0;
let same = 0;

// Without this script every answer is shown with its evidence, so the page still works.
document.querySelector("#tries").classList.add("live");

function show(index) {
  current = index;
  tries.forEach((item, i) => { item.hidden = i !== index; });
  step.hidden = true;
}

function restart() {
  same = 0;
  tally.textContent = "";
  for (const item of tries) {
    item.classList.remove("done");
    for (const button of item.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", "false");
      button.disabled = false;
      button.classList.remove("right");
    }
  }
  show(0);
}

for (const item of tries) {
  const answer = Number(item.dataset.answer);
  const reveal = item.querySelector(".reveal");
  const verdict = item.querySelector(".verdict");
  for (const button of item.querySelectorAll("button")) {
    button.addEventListener("click", () => {
      const picked = Number(button.dataset.score);
      if (picked === answer) same += 1;
      button.setAttribute("aria-pressed", "true");
      for (const other of item.querySelectorAll("button")) {
        other.disabled = true;
        other.classList.toggle("right", Number(other.dataset.score) === answer);
      }
      verdict.textContent = picked === answer ? `The playbook also gives this a ${answer}.` : `You gave it a ${picked}. The playbook gives it a ${answer}.`;
      item.classList.add("done");
      const last = current === tries.length - 1;
      next.textContent = last ? "Start again" : "Next answer";
      tally.textContent = last ? `You and the playbook agreed on ${same} of ${tries.length}. Two interviewers who disagree should compare the words they heard, not the scores.` : "";
      step.hidden = false;
      reveal.scrollIntoView({ block: "nearest" });
    });
  }
}

next.addEventListener("click", () => {
  if (current === tries.length - 1) restart();
  else show(current + 1);
  const heading = tries[current].querySelector("h3");
  heading.tabIndex = -1;
  heading.focus();
});

restart();
