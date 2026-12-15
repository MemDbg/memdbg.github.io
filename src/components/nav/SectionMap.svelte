<script lang="ts">
  /* The offset map in the sidebar (wide screens): every section with its offset.
     Without JavaScript it is still a working list of links; with it, the current section is marked. */
  import { onMount } from 'svelte';
  import { hex } from '../../lib/hex';
  import type { NavSection } from '../../lib/offsets';
  import { tracker } from '../../lib/section-tracker.svelte';

  let { sections }: { sections: NavSection[] } = $props();

  onMount(() => tracker.start(sections.map((s) => s.id)));
</script>

<nav aria-label="Sections" class="font-mono text-small">
  <p
    class="mb-[0.35rem] grid grid-cols-[4.75rem_1fr] px-[0.6rem] text-label tracking-[0.08em] text-muted uppercase"
    aria-hidden="true"
  >
    <span>offset</span><span>symbol</span>
  </p>
  <ol class="border-l border-line">
    {#each sections as s (s.id)}
      <li hidden={tracker.visibleIds !== null && !tracker.visibleIds.includes(s.id)}>
        <a
          href="#{s.id}"
          aria-current={tracker.current === s.id ? 'location' : undefined}
          class="relative grid grid-cols-[4.75rem_1fr] rounded-r px-[0.6rem] py-[0.3rem] text-muted no-underline transition-colors hover:bg-sunk hover:text-text aria-[current]:text-accent aria-[current]:before:absolute aria-[current]:before:inset-y-1 aria-[current]:before:-left-px aria-[current]:before:w-0.5 aria-[current]:before:rounded-sm aria-[current]:before:bg-accent"
        >
          <span class="tabular-nums" aria-hidden="true">{hex(s.at)}</span>
          <span>{s.name}</span>
        </a>
      </li>
    {/each}
  </ol>
</nav>
