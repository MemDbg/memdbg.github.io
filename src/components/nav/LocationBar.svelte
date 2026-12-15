<script lang="ts">
  /* The location bar on narrow screens: the current section's offset and name, its position, and a
     reading-progress line. The button opens the full offset map as a menu of links.
     Keyboard: Down/Up move through the entries (wrapping), Home/End jump to the ends, Escape closes. */
  import { onMount, tick } from 'svelte';
  import { hex } from '../../lib/hex';
  import type { NavSection } from '../../lib/offsets';
  import { tracker } from '../../lib/section-tracker.svelte';

  let { module, sections }: { module: string; sections: NavSection[] } = $props();

  let open = $state(false);
  let button: HTMLButtonElement;
  let list: HTMLOListElement;

  /** Moves an element to the end of <body>, and removes it with the component. */
  const toBody = (node: HTMLElement) => {
    document.body.append(node);
    return () => node.remove();
  };

  const visible = $derived(
    tracker.visibleIds === null ? sections : sections.filter((s) => tracker.visibleIds!.includes(s.id)),
  );
  // Before the tracker starts (and without JavaScript) the first section counts as current.
  const current = $derived(
    tracker.visibleIds === null ? sections[0] : visible.find((s) => s.id === tracker.current),
  );

  onMount(() => {
    tracker.start(sections.map((s) => s.id));
    // Back on a wide screen the bar is hidden, so a menu left open would be stranded.
    // The width is --breakpoint-sidebar in global.css.
    const wide = matchMedia('(min-width: 56.3125rem)');
    const onWide = () => wide.matches && close(false);
    wide.addEventListener('change', onWide);
    return () => wide.removeEventListener('change', onWide);
  });

  async function close(returnFocus = true) {
    if (!open) return;
    open = false;
    if (returnFocus) {
      await tick();
      button.focus();
    }
  }

  function onKeydown(event: KeyboardEvent) {
    if (!open) return;
    const links = [...list.querySelectorAll<HTMLAnchorElement>('li:not([hidden]) a')];
    const n = links.length;
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    // From the button, Down goes to the first entry and Up to the last; inside the list they wrap.
    const step = (d: 1 | -1) => links[((at < 0 ? (d > 0 ? -1 : n) : at) + d + n) % n];
    const target = {
      Escape: null,
      ArrowDown: step(1),
      ArrowUp: step(-1),
      Home: at >= 0 ? links[0] : undefined,
      End: at >= 0 ? links.at(-1) : undefined,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (target === null) close();
    else target.focus();
  }

  function jump(event: MouseEvent, id: string) {
    event.preventDefault();
    close(false);
    const section = document.getElementById(id);
    if (!section) return;
    history.replaceState(null, '', `${location.search}#${id}`);
    // Smooth unless the visitor prefers reduced motion: that comes from the page's CSS scroll-behavior.
    section.scrollIntoView({ block: 'start' });
    // Move keyboard and screen-reader focus to the section that was jumped to.
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  }

  // Focus moving out of the bar closes the menu, so it can't cover what has focus (WCAG 2.4.11).
  // The bar is the <nav> around this island (Shell.astro), which also holds the theme switch.
  function onFocusin(event: FocusEvent) {
    if (open && event.target instanceof Node && !button.closest('nav')?.contains(event.target)) close(false);
  }
</script>

<svelte:document onkeydown={onKeydown} onfocusin={onFocusin} />

<button
  bind:this={button}
  type="button"
  class="loc-btn"
  aria-expanded={open}
  aria-controls="loc-panel"
  disabled={!current}
  onclick={() => (open ? close() : (open = true))}
>
  <span class="sr-only">Jump to section. Current: </span>
  <span class="text-accent tabular-nums" aria-hidden="true">{hex(current?.at ?? 0)}</span>
  <span class="min-w-0 flex-1 truncate">
    <span class="text-muted max-[380px]:hidden" aria-hidden="true">{module}!</span><span class="font-medium">
      {current?.name ?? 'no matches'}
    </span>
  </span>
  <span class="text-muted tabular-nums" aria-hidden="true">
    {current ? visible.indexOf(current) + 1 : 0}/{visible.length}
  </span>
  <svg class="chev size-[1em] shrink-0 text-muted" aria-hidden="true" focusable="false">
    <use href="/icons.svg#chevron-down"></use>
  </svg>
</button>

<div class="absolute inset-x-0 -bottom-px h-0.5" aria-hidden="true">
  <span class="block h-full origin-left bg-accent" style:transform="scaleX({tracker.progress})"></span>
</div>

<div id="loc-panel" class="loc-panel" hidden={!open}>
  <p
    class="mx-0 mt-hair mb-1 grid grid-cols-[5rem_1fr_auto] px-[0.65rem] text-label tracking-[0.08em] text-muted uppercase"
    aria-hidden="true"
  >
    <span>offset</span><span>symbol</span><span>size</span>
  </p>
  <ol bind:this={list}>
    {#each sections as s (s.id)}
      <li hidden={!visible.includes(s)}>
        <a
          href="#{s.id}"
          aria-current={current?.id === s.id ? 'location' : undefined}
          onclick={(e) => jump(e, s.id)}
        >
          <span class="addr tabular-nums" aria-hidden="true">{hex(s.at)}</span>
          <span>{s.name}</span>
          <span class="text-xs text-muted tabular-nums" aria-hidden="true">
            {s.size.toLocaleString('en')} ch
          </span>
        </a>
      </li>
    {/each}
  </ol>
</div>

<!-- A tap outside closes the menu (and lands nowhere else). Keyboard users close it with Escape (handled above).
     It moves to <body> to cover the whole page: inside the bar, whose backdrop blur makes it the
     containing block of fixed elements, it would cover only the bar. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="loc-scrim" hidden={!open} onclick={() => close(false)} {@attach toBody}></div>

<style>
  /* Interactive states are easier to read here than as long utility lists. */
  .loc-btn {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 0.6rem;
    min-height: 44px;
    padding: 0 0.8rem;
    border: 1px solid var(--color-line);
    border-radius: var(--radius-box);
    background: var(--color-panel);
    font: 400 var(--text-small) var(--font-mono);
    text-align: left;
    cursor: pointer;
  }
  /* :where keeps this as specific as the open state below, which must win: on touch screens the
     button stays hovered after the tap that opens it. */
  .loc-btn:hover:where(:not(:disabled)) {
    border-color: var(--color-line-2);
  }
  .loc-btn:disabled {
    cursor: default;
  }
  .loc-btn:disabled .chev {
    opacity: 0.4;
  }
  .loc-btn[aria-expanded='true'] {
    border-color: var(--color-accent);
  }
  .chev {
    transition: transform 0.2s;
  }
  .loc-btn[aria-expanded='true'] .chev {
    transform: rotate(180deg);
  }

  .loc-panel {
    position: absolute;
    top: calc(100% + 6px);
    left: var(--spacing-gutter);
    right: var(--spacing-gutter);
    z-index: 20;
    max-height: calc(100dvh - 5rem);
    overflow: auto;
    padding: 0.5rem;
    border: 1px solid var(--color-line);
    border-radius: calc(var(--radius-box) + 2px);
    background: var(--color-panel);
    box-shadow: 0 12px 32px -12px rgb(28 19 23 / 0.28);
    font-family: var(--font-mono);
  }
  :global([data-theme='dark']) .loc-panel {
    box-shadow: 0 12px 32px -8px rgb(0 0 0 / 0.6);
  }
  .loc-panel a {
    display: grid;
    grid-template-columns: 5rem 1fr auto;
    align-items: center;
    min-height: 44px;
    padding: 0 0.65rem;
    border-radius: 6px;
    color: var(--color-text);
    font-size: 0.875rem;
    text-decoration: none;
  }
  .loc-panel a .addr {
    color: var(--color-muted);
  }
  .loc-panel a:hover {
    background: var(--color-sunk);
    color: var(--color-text);
  }
  .loc-panel a[aria-current] {
    background: var(--color-accent-soft);
    color: var(--color-accent);
  }
  .loc-panel a[aria-current] .addr {
    color: var(--color-accent);
  }

  .loc-scrim {
    position: fixed;
    inset: 0;
    z-index: 10;
    background: rgb(19 16 18 / 0.28);
  }

  @media (prefers-reduced-motion: no-preference) {
    .loc-panel:not([hidden]) {
      animation: drop 0.16s ease-out;
    }
    .loc-scrim:not([hidden]) {
      animation: fade 0.16s ease-out;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .chev {
      transition: none;
    }
  }
  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
