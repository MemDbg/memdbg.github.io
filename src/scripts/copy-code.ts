/* The Copy buttons on code blocks (src/components/post/CodeBlock.astro).
   The button's label says what happened, then goes back to "Copy"; a status region announces it. */
const RESET_AFTER_MS = 1600;

for (const block of document.querySelectorAll<HTMLElement>('[data-code]')) {
  const button = block.querySelector('[data-copy]');
  const label = block.querySelector('[data-copy-label]');
  const status = block.querySelector('[data-copy-status]');
  const code = block.querySelector('pre');
  if (!button || !label || !status || !code) continue;
  button.addEventListener('click', async () => {
    let result = 'Copied';
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
    } catch {
      result = 'Copy failed';
    }
    label.textContent = result;
    status.textContent = result;
    setTimeout(() => {
      label.textContent = 'Copy';
      status.textContent = '';
    }, RESET_AFTER_MS);
  });
}
