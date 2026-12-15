/* Topics are interest ids. These helpers work for projects and posts alike. */

interface Tagged {
  data: { topics: { id: string }[] };
}

const hasTopic = (item: Tagged, topic: string) => item.data.topics.some((t) => t.id === topic);

/** The interests used by at least one item, in the interests' own order, with how many items use each. */
export const topicCounts = <I extends { id: string }>(interests: I[], items: Tagged[]) =>
  interests
    .map((interest) => ({ ...interest, count: items.filter((item) => hasTopic(item, interest.id)).length }))
    .filter((t) => t.count > 0);
