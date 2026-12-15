<script lang="ts">
  /* One filter choice: its name and how many items it would show. */
  let {
    label,
    count,
    pressed,
    disabled = false,
    onclick,
  }: {
    label: string;
    count: number;
    pressed: boolean;
    /** For a choice that would show nothing. */
    disabled?: boolean;
    onclick: () => void;
  } = $props();
</script>

<!-- Hover styles skip pressed buttons, so a selected filter keeps its colours under the pointer. -->
<button
  type="button"
  aria-pressed={pressed}
  {disabled}
  {onclick}
  class="min-h-8 cursor-pointer rounded-md border border-line bg-panel px-2 text-muted enabled:not-aria-pressed:hover:border-line-2 enabled:not-aria-pressed:hover:text-text disabled:cursor-default disabled:opacity-45 aria-pressed:border-accent/45 aria-pressed:bg-accent-soft aria-pressed:text-accent"
>
  {label.toLowerCase()}
  {count}
</button>
