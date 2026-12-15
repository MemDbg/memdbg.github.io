/* Link rows (see .link-row in global.css; loaded once by Shell.astro): a click on a row's selectable text opens the row's page,
   unless the visitor was selecting text. Ctrl/Cmd/Shift-click and middle-click open it in a new tab,
   like a normal link. Links and buttons inside the row act on their own. */

const rowLinkFor = (event: MouseEvent) => {
  const target = event.target as Element;
  const row = target.closest('.link-row');
  if (!row || target.closest('a, button, summary, input')) return null;
  if (String(getSelection())) return null;
  return row.querySelector<HTMLAnchorElement>('.row-link');
};

document.addEventListener('click', (event) => {
  const link = event.button === 0 ? rowLinkFor(event) : null;
  if (!link) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey) window.open(link.href, '_blank', 'noopener');
  else link.click();
});

document.addEventListener('auxclick', (event) => {
  const link = event.button === 1 ? rowLinkFor(event) : null;
  if (!link) return;
  event.preventDefault();
  window.open(link.href, '_blank', 'noopener');
});
