/* Rules for the experience timeline. */

/** The homepage shows this many work entries, plus the newest education entry. */
const HOME_WORK = 2;

interface Entry {
  body?: string | undefined;
  data: { kind: 'work' | 'education'; start: string; end?: string | undefined };
}

/** Newest first: ongoing entries (no end) lead, then by end month, then by start month. Work before education. */
export const timeline = <E extends Entry>(entries: E[]) => {
  const newest = (a: E, b: E) =>
    (b.data.end ?? '9999').localeCompare(a.data.end ?? '9999') || b.data.start.localeCompare(a.data.start);
  const of = (kind: Entry['data']['kind']) => entries.filter((e) => e.data.kind === kind).sort(newest);
  return [...of('work'), ...of('education')];
};

/** The homepage preview: the newest work entries and the newest education entry. */
export const homeTimeline = <E extends Entry>(entries: E[]) => {
  const all = timeline(entries);
  return [
    ...all.filter((e) => e.data.kind === 'work').slice(0, HOME_WORK),
    ...all.filter((e) => e.data.kind === 'education').slice(0, 1),
  ];
};

/** An entry gets its own write-up page when its file has a body. */
export const hasWriteup = (entry: Entry) => Boolean(entry.body?.trim());

interface TaggedEntry {
  data: { topics: { id: string }[]; highlights: { topics: { id: string }[] }[] };
}

/** Every topic an entry touches: its own and its highlights'. */
export const entryTopics = (entry: TaggedEntry) => [
  ...new Set([...entry.data.topics, ...entry.data.highlights.flatMap((h) => h.topics)].map((t) => t.id)),
];
