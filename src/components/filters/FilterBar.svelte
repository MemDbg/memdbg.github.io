<script lang="ts">
  /* The row of filter buttons above a list, and the screen-reader message that reports each result.
     Hidden without JavaScript, when the buttons could do nothing and the full list shows. */
  import type { Snippet } from 'svelte';

  let {
    label,
    status,
    grouped = false,
    children,
  }: {
    /** Names the buttons for screen readers: "Filter by topic". */
    label: string;
    /** Read out after each change; never shown. */
    status: string;
    /** The buttons come in groups (kind, issuer): on phones the groups get wider gaps instead of dividers. */
    grouped?: boolean;
    children: Snippet;
  } = $props();
</script>

<div
  role="group"
  aria-label={label}
  class={[
    'mb-7 flex flex-wrap items-baseline font-mono text-xs leading-label no-js:hidden',
    grouped ? 'gap-x-[0.6rem] gap-y-[0.35rem] sm:gap-hair' : 'gap-hair',
  ]}
>
  {@render children()}
</div>
<p class="sr-only" aria-live="polite">{status}</p>
