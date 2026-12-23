const form = document.getElementById('contact-form');
const summary = document.getElementById('error-summary');
const status = document.getElementById('form-status');
const fields = [...form.querySelectorAll('input, textarea')];

// Without JavaScript, the browser's built-in validation still applies.
form.noValidate = true;

function getError(field) {
  const value = field.value.trim();
  const label = field.labels[0].textContent;
  if (!value) return `${label} is required.`;
  if (field.type === 'email' && field.validity.typeMismatch) {
    return 'Enter an email address like name@example.com.';
  }
  if (field.minLength > 0 && value.length < field.minLength) {
    return `${label} must be at least ${field.minLength} characters.`;
  }
  return '';
}

function showError(field, message) {
  const error = document.getElementById(`${field.id}-error`);
  const hint = document.getElementById(`${field.id}-hint`);
  error.textContent = message;
  error.hidden = !message;
  field.setAttribute('aria-invalid', String(Boolean(message)));

  const ids = [hint?.id, message ? error.id : null].filter(Boolean).join(' ');
  if (ids) field.setAttribute('aria-describedby', ids);
  else field.removeAttribute('aria-describedby');
}

function showSummary(invalid) {
  const heading = document.createElement('h2');
  heading.textContent = 'Please fix the following:';

  const list = document.createElement('ul');
  for (const { field, message } of invalid) {
    const link = document.createElement('a');
    link.href = `#${field.id}`;
    link.textContent = message;
    link.addEventListener('click', (event) => {
      event.preventDefault();
      field.focus();
    });
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }

  summary.replaceChildren(heading, list);
  summary.hidden = false;
  summary.focus();
}

// Clear a field's error as soon as it has been corrected.
for (const field of fields) {
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true' && !getError(field)) {
      showError(field, '');
    }
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  status.textContent = '';
  summary.hidden = true;

  const invalid = [];
  for (const field of fields) {
    const message = getError(field);
    showError(field, message);
    if (message) invalid.push({ field, message });
  }
  if (invalid.length) {
    showSummary(invalid);
    return;
  }

  const button = form.querySelector('button');
  button.setAttribute('aria-disabled', 'true');
  if (button.dataset.sending) return;
  button.dataset.sending = 'true';
  status.textContent = 'Sending your message…';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    form.reset();
    status.textContent = 'Thank you. Your message has been sent.';
  } catch {
    status.textContent = 'Your message could not be sent. Please email binshababu511@gmail.com instead.';
  } finally {
    button.removeAttribute('aria-disabled');
    delete button.dataset.sending;
  }
});
