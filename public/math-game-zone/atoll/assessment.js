export class Assessment {
  constructor() {
    this.answers = new Map();
    this.attemptsCount = 0;
    this.hintsUsed = 0;
    this.errorsCount = 0;
  }
  answer(id, correct) {
    const before = this.answers.get(id);
    this.attemptsCount++;
    if (!correct) this.errorsCount++;
    this.answers.set(id, {
      firstCorrect: before?.firstCorrect ?? correct,
      solved: correct || before?.solved || false,
    });
    return correct;
  }
  hint() {
    this.hintsUsed++;
  }
  metrics() {
    return {
      firstAttemptCorrect:
        this.answers.size > 0 &&
        [...this.answers.values()].every((q) => q.firstCorrect && q.solved),
      attemptsCount: this.attemptsCount,
      hintsUsed: this.hintsUsed,
      errorsCount: this.errorsCount,
      questionsCount: this.answers.size,
    };
  }
}
export const tierLabel = (tier) =>
  ({
    completed: "Completed",
    help: "Completed with Help",
    mastered: "Mastered",
  })[tier] || "Completed";
export function focusView(root) {
  const heading = root.querySelector(".game-prompt") || root.querySelector("h1,h2,h3") || root;
  if(heading.classList.contains("game-prompt")){heading.setAttribute("role","heading");heading.setAttribute("aria-level","2");}
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}
export function showWorked(root, q, options={}) {
  if (root.querySelector(".worked-feedback")) return;
  const previous = document.activeElement,
    buttons = [...root.querySelectorAll("button:not(:disabled)")];
  buttons.forEach((b) => (b.disabled = true));
  const region = document.createElement("section");
  region.className = "worked-feedback";
  region.setAttribute("role", "region");
  region.setAttribute("aria-label", "Learning help");
  region.tabIndex = -1;
  const heading = document.createElement("h3");
  heading.textContent = "Let’s try a strategy";
  region.append(heading);
  const steps = document.createElement("ol");
  const message=document.createElement('p');message.textContent=options.message||q.model?.hintStages?.[0]||'Think about the quantities and the units.';
  const strategy=document.createElement('div');
  const reveal=document.createElement('button');reveal.type='button';reveal.className='option';reveal.textContent='Show a visual strategy';
  let stage=1;
  reveal.onclick=()=>{
    options.onHint?.();stage++;
    if(stage===2){heading.textContent='Use a visual strategy';message.textContent=q.model?.hintStages?.[1]||q.hint;strategy.innerHTML=q.visual;reveal.textContent='Show the worked solution';}
    else{heading.textContent='Worked solution';message.textContent='Study the method, then check your understanding on a different problem.';strategy.replaceChildren();for(const text of q.steps){const li=document.createElement('li');li.textContent=text;steps.append(li);}strategy.append(steps);reveal.remove();
      if(options.parallel){const transfer=document.createElement('section');transfer.className='transfer-task';const p=document.createElement('p');p.textContent=options.parallel.shortText||options.parallel.rawText||options.parallel.text;
        const field=document.createElement('input');field.type='number';field.step='any';field.setAttribute('aria-label','Answer to the similar problem');
        const check=document.createElement('button');check.type='button';check.className='primary';check.textContent='Check the similar problem';const feedback=document.createElement('p');feedback.setAttribute('role','status');
        check.onclick=()=>{if(field.value===''){feedback.textContent='Enter your answer first.';return;}const correct=Math.abs(Number(field.value)-options.parallel.answer)<1e-8;options.onTransfer?.(options.parallel,correct);feedback.textContent=correct?'You solved a different problem independently.':'Try the strategy on this new problem. Check each quantity again.';if(correct)check.disabled=true;};
        transfer.append(p,field,check,feedback);strategy.append(transfer);}
    }
    region.focus();
  };
  region.append(message,strategy,reveal);
  const retry = document.createElement("button");
  retry.className = "primary";
  retry.textContent = "Try again";
  retry.onclick = () => {
    region.remove();
    buttons.filter((b) => b.isConnected).forEach((b) => (b.disabled = false));
    if(typeof options==='function')options();else options.onClose?.();
    if (previous?.isConnected && !previous.disabled) previous.focus();
    else focusView(root);
  };
  region.append(retry);
  root.append(region);
  region.focus();
}
