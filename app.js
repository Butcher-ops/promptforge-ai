const form = document.querySelector('#prompt-form');
const task = document.querySelector('#task');
const format = document.querySelector('#format');
const goal = document.querySelector('#goal');
const audience = document.querySelector('#audience');
const tone = document.querySelector('#tone');
const context = document.querySelector('#context');
const output = document.querySelector('#prompt-output');
const status = document.querySelector('#prompt-status');
const copyButton = document.querySelector('#copy-prompt');
const saveButton = document.querySelector('#save-prompt');
const resetButton = document.querySelector('#reset-form');
const savedPrompts = document.querySelector('#saved-prompts');
const savedCount = document.querySelector('#saved-count');

let currentPrompt = '';
let library = JSON.parse(localStorage.getItem('promptforge-library') || '[]');

const taskNotes = {
  writing: 'Use a clear structure and make the writing original, accurate, and easy to read.',
  learning: 'Explain ideas in plain language, use examples, and check understanding along the way.',
  coding: 'Explain the approach before the code, use good practices, and point out how to run or test it.',
  planning: 'Make the plan practical, realistic, and ordered by priority.',
  research: 'Separate confirmed facts from assumptions and cite reliable sources when possible.',
  creative: 'Offer fresh ideas while following the requested mood, audience, and constraints.'
};

function buildPrompt() {
  const chosenGoal = goal.value.trim();
  const chosenAudience = audience.value.trim() || 'someone who wants a useful answer';
  const chosenContext = context.value.trim();
  const taskName = task.options[task.selectedIndex].text.toLowerCase();

  return [
    'Act as an expert ' + taskName + ' assistant.',
    '',
    'My goal: ' + chosenGoal,
    'Audience: ' + chosenAudience,
    'Tone: ' + tone.value,
    '',
    'Please give me ' + format.value + '.',
    chosenContext ? '' : null,
    chosenContext ? 'Important context: ' + chosenContext : null,
    '',
    'Requirements:',
    '- ' + taskNotes[task.value],
    '- Be specific instead of vague.',
    '- If information is missing, state a reasonable assumption and continue.',
    '- End with one practical next step I can take.',
    '',
    'Before you finish, quickly check that your response directly helps me achieve my goal.'
  ].filter((line) => line !== null).join('\n');
}

function showPrompt(prompt) {
  currentPrompt = prompt;
  output.textContent = prompt;
  status.textContent = 'Prompt forged';
  status.classList.add('ready');
  copyButton.disabled = false;
  saveButton.disabled = false;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
  }
}

function makeSmallButton(label, className, datasetKey, index) {
  const button = document.createElement('button');
  button.className = 'small-button ' + className;
  button.type = 'button';
  button.textContent = label;
  button.dataset[datasetKey] = index;
  return button;
}

function renderLibrary() {
  savedCount.textContent = library.length + ' saved';
  savedPrompts.replaceChildren();

  if (!library.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Nothing saved yet. Forge a prompt you love and save it here.';
    savedPrompts.appendChild(empty);
    return;
  }

  library.forEach((prompt, index) => {
    const item = document.createElement('article');
    const preview = document.createElement('p');
    const actions = document.createElement('div');

    item.className = 'saved-item';
    preview.textContent = prompt;
    actions.className = 'saved-item-actions';
    actions.append(
      makeSmallButton('Copy', '', 'copy', index),
      makeSmallButton('Delete', 'delete', 'delete', index)
    );
    item.append(preview, actions);
    savedPrompts.appendChild(item);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!goal.value.trim()) return;
  showPrompt(buildPrompt());
});

copyButton.addEventListener('click', async () => {
  await copyText(currentPrompt);
  copyButton.textContent = 'Copied!';
  setTimeout(() => { copyButton.textContent = 'Copy prompt'; }, 1600);
});

saveButton.addEventListener('click', () => {
  if (!currentPrompt || library.includes(currentPrompt)) return;
  library.unshift(currentPrompt);
  localStorage.setItem('promptforge-library', JSON.stringify(library));
  renderLibrary();
  saveButton.textContent = 'Saved!';
  setTimeout(() => { saveButton.textContent = 'Save to library'; }, 1600);
});

savedPrompts.addEventListener('click', async (event) => {
  const copyIndex = event.target.dataset.copy;
  const deleteIndex = event.target.dataset.delete;

  if (copyIndex !== undefined) {
    await copyText(library[copyIndex]);
    event.target.textContent = 'Copied!';
    setTimeout(() => { event.target.textContent = 'Copy'; }, 1300);
  }

  if (deleteIndex !== undefined) {
    library.splice(deleteIndex, 1);
    localStorage.setItem('promptforge-library', JSON.stringify(library));
    renderLibrary();
  }
});

resetButton.addEventListener('click', () => {
  form.reset();
  currentPrompt = '';
  output.innerHTML = '<p class="placeholder">Your finished prompt will appear here. Try writing a goal on the left, then press <strong>Forge my prompt</strong>.</p>';
  status.textContent = 'Waiting for an idea';
  status.classList.remove('ready');
  copyButton.disabled = true;
  saveButton.disabled = true;
  goal.focus();
});

renderLibrary();
