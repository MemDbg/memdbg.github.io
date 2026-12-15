<script lang="ts">
  /* Shown when the chosen filters leave nothing: says so, and offers to clear them.
     The same dashed box as EmptyState.astro, with a button. */
  import type { Snippet } from 'svelte';

  let { action, onclear, children }: { action: string; onclear: () => void; children: Snippet } = $props();
</script>

<p
  class="mb-8 flex flex-wrap items-center gap-[0.65rem] rounded-box border border-dashed border-line-2 px-4 py-box text-sm text-muted [&_em]:font-medium [&_em]:text-text [&_em]:not-italic"
>
  <span>{@render children()}</span>
  <button
    type="button"
    onclick={onclear}
    class="min-h-8 cursor-pointer rounded-md border border-line bg-panel px-box text-small font-medium text-text hover:border-line-2 hover:bg-sunk"
  >
    {action}
  </button>
</p>
