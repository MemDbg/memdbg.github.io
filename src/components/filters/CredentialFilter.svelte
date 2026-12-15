<script lang="ts" module>
  export type FacetKey = 'kind' | 'issuer';
  export interface Facet {
    key: FacetKey;
    /** Names the button group for screen readers: "Kind". */
    label: string;
    /** In first-seen order. `id` goes in the address (?kind=badge), `text` on the button. */
    values: { id: string; text: string }[];
  }
</script>

<script lang="ts">
  /* Kind and issuer filters for the credentials page. They combine: each count says what a button
     would show given the other filter, and a button that would show nothing is disabled. Pressing
     the chosen value again clears it. Table rows carry data-kind and data-issuer; years left with
     no rows are hidden, which the offset map and location bar follow. The choice is kept in the
     address. Without JavaScript the buttons are hidden and everything shows. */
  import { onMount } from 'svelte';
  import FilterBar from './FilterBar.svelte';
  import FilterButton from './FilterButton.svelte';
  import NoMatch from './NoMatch.svelte';

  type Choice = Record<FacetKey, string>;

  let {
    facets,
    items,
  }: {
    /** Only facets with more than one value: the others have nothing to filter. */
    facets: Facet[];
    /** Each credential's facet ids, for the counts. */
    items: Choice[];
  } = $props();

  const none: Choice = { kind: '', issuer: '' };
  let chosen = $state<Choice>({ ...none });
  let status = $state('');

  const matches = (item: Choice, choice: Choice) =>
    facets.every(({ key }) => !choice[key] || item[key] === choice[key]);
  const countWith = (key: FacetKey, id: string) =>
    items.filter((item) => matches(item, { ...chosen, [key]: id })).length;
  const anyChosen = $derived(facets.some(({ key }) => chosen[key]));
  const shown = $derived(items.filter((item) => matches(item, chosen)).length);

  function apply(announce = true) {
    const main = document.getElementById('main')!;
    for (const row of main.querySelectorAll<HTMLElement>('tr[data-kind]')) {
      const { kind = '', issuer = '' } = row.dataset;
      row.hidden = !matches({ kind, issuer }, chosen);
    }
    for (const section of main.querySelectorAll<HTMLElement>('section[data-section]')) {
      section.hidden = !section.querySelector('tr[data-kind]:not([hidden])');
    }

    const description = facets
      .filter(({ key }) => chosen[key])
      .map(
        ({ key, label, values }) =>
          `${label.toLowerCase()} ${values.find((v) => v.id === chosen[key])!.text}`,
      )
      .join(', ');
    status = announce
      ? `Showing ${shown} credential${shown === 1 ? '' : 's'}${description ? ` (${description})` : ''}.`
      : '';

    const url = new URL(location.href);
    for (const { key } of facets) {
      if (chosen[key]) url.searchParams.set(key, chosen[key]);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, '', url);
  }

  function choose(key: FacetKey, id: string) {
    chosen[key] = chosen[key] === id ? '' : id;
    apply();
  }

  function clear() {
    chosen = { ...none };
    apply();
  }

  onMount(() => {
    const params = new URLSearchParams(location.search);
    for (const { key, values } of facets) {
      const id = params.get(key) ?? '';
      if (values.some((v) => v.id === id)) chosen[key] = id;
    }
    // Quietly: a screen reader is just starting on the page, and the pressed buttons show the filters.
    if (anyChosen) apply(false);
  });
</script>

<FilterBar label="Filter credentials" {status} grouped>
  <FilterButton label="all" count={items.length} pressed={!anyChosen} onclick={clear} />
  {#each facets as { key, label, values } (key)}
    <span aria-hidden="true" class="mx-[0.35rem] h-[18px] w-px self-center bg-line-2 max-sm:hidden"></span>
    <span role="group" aria-label={label} class="inline-flex flex-wrap gap-hair">
      {#each values as { id, text } (id)}
        {@const count = countWith(key, id)}
        <FilterButton
          label={text}
          {count}
          pressed={chosen[key] === id}
          disabled={count === 0 && chosen[key] !== id}
          onclick={() => choose(key, id)}
        />
      {/each}
    </span>
  {/each}
</FilterBar>
{#if anyChosen && shown === 0}
  <NoMatch action="Show all credentials" onclear={clear}>No credentials match these filters.</NoMatch>
{/if}
