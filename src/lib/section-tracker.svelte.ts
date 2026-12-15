/* Which section the reader is in, shared by the offset map (wide screens) and the location bar
   (narrow screens). A section becomes current once its top passes the reading line: just under
   the location bar when that shows, otherwise a quarter of the way down the window. At the very
   bottom of the page the last section wins, so short final sections can still be current.
   Sections hidden by a filter (the `hidden` attribute) drop out; their offsets never change. */

class SectionTracker {
  /** id of the current section, or null when every section is hidden. */
  current = $state<string | null>(null);
  /** ids of the sections that aren't hidden. null until the tracker starts: then all count as visible. */
  visibleIds = $state<string[] | null>(null);
  /** How far down the page the reader is, 0–1. */
  progress = $state(0);
  #started = false;

  /** Starts tracking. Both components call this; only the first call does anything. */
  start(ids: string[]) {
    if (this.#started) return;
    this.#started = true;
    const sections = ids.map((id) => document.getElementById(id)).filter((el) => el !== null);
    let queued = false;

    const update = () => {
      queued = false;
      const visible = sections.filter((el) => !el.hidden);
      const visibleIds = visible.map((el) => el.id);
      if (visibleIds.join() !== this.visibleIds?.join()) this.visibleIds = visibleIds;

      const max = document.documentElement.scrollHeight - innerHeight;
      this.progress = max > 0 ? Math.min(1, scrollY / max) : 1;
      if (!visible.length) {
        this.current = null;
        return;
      }
      const bar = document.getElementById('locbar');
      const line =
        bar && getComputedStyle(bar).display !== 'none'
          ? bar.getBoundingClientRect().bottom + 24
          : innerHeight * 0.25;
      let current = visible[0]!;
      for (const el of visible) if (el.getBoundingClientRect().top <= line) current = el;
      if (max > 0 && scrollY >= max - 2) current = visible.at(-1)!;
      this.current = current.id;
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    // Filters show and hide sections by toggling `hidden`.
    new MutationObserver(queue).observe(document.getElementById('main') ?? document.body, {
      subtree: true,
      attributeFilter: ['hidden'],
    });
    update();
  }
}

export const tracker = new SectionTracker();
