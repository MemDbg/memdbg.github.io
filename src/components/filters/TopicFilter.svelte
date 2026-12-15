<script lang="ts">
  /* Topic buttons above a list (projects, posts). Rows are rendered by Astro and carry
     data-topics="id id"; choosing a topic hides the other rows, then hides any <Section>
     left empty, which the offset map and location bar follow. The choice is kept in the
     address (?topic=), so links such as the homepage interests open the list filtered.
     Without JavaScript the buttons are hidden and every row shows. */
  import { onMount } from 'svelte';
  import FilterBar from './FilterBar.svelte';
  import FilterButton from './FilterButton.svelte';
  import NoMatch from './NoMatch.svelte';

  interface Topic {
    id: string;
    short: string;
    /** How many rows have this topic. */
    count: number;
  }

  let {
    topics,
    total,
    labels,
    noun,
  }: {
    /** Topics that have at least one row, in display order. */
    topics: Topic[];
    total: number;
    /** Full names of every interest, so ?topic= for one with no rows can still be named. */
    labels: Record<string, string>;
    /** What a row is: ['project', 'projects']. */
    noun: [string, string];
  } = $props();

  let current = $state('');
  const shown = $derived(current ? (topics.find((t) => t.id === current)?.count ?? 0) : total);
  let status = $state('');

  const count = (n: number) => `${n} ${noun[n === 1 ? 0 : 1]}`;

  function apply(topic: string, announce = true) {
    // hasOwn, not `in`: ?topic=constructor must not match what every object inherits.
    current = Object.hasOwn(labels, topic) ? topic : '';
    const main = document.getElementById('main')!;
    for (const row of main.querySelectorAll<HTMLElement>('[data-topics]')) {
      row.hidden = current !== '' && !(row.dataset['topics'] ?? '').split(' ').includes(current);
    }
    for (const section of main.querySelectorAll<HTMLElement>('section[data-section]')) {
      section.hidden = !section.querySelector('[data-topics]:not([hidden])');
    }
    status = !announce
      ? ''
      : current
        ? `Showing ${count(shown)} under ${labels[current]}.`
        : `Showing all ${count(total)}.`;

    const url = new URL(location.href);
    if (current) url.searchParams.set('topic', current);
    else url.searchParams.delete('topic');
    history.replaceState(null, '', url);
  }

  onMount(() => {
    const topic = new URLSearchParams(location.search).get('topic');
    // Quietly: a screen reader is just starting on the page, and the pressed button shows the topic.
    if (topic) apply(topic, false);
  });
</script>

<FilterBar label="Filter by topic" {status}>
  <FilterButton label="all" count={total} pressed={current === ''} onclick={() => apply('')} />
  {#each topics as topic (topic.id)}
    <FilterButton
      label={topic.short}
      count={topic.count}
      pressed={current === topic.id}
      onclick={() => apply(topic.id)}
    />
  {/each}
</FilterBar>
{#if current && shown === 0}
  <NoMatch action="Show all {noun[1]}" onclear={() => apply('')}>
    No {noun[1]} under <em>{labels[current]}</em> yet.
  </NoMatch>
{/if}
