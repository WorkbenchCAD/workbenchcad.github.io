'use strict';
// Local-only convenience: the draft is not transmitted or persisted.
const draft = document.querySelector('#feedback-draft');
const status = document.querySelector('#copy-status');
document.querySelector('#copy-feedback').addEventListener('click', async () => {
  if (!draft.value.trim()) {
    status.textContent = 'Write a message first.';
    draft.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Copied. Review your message before sharing it.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'Select and copy your message manually.';
  }
});
