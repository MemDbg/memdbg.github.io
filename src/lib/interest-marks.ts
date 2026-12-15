/* Where each interest in the About table leads.
   - If every project with that topic is in the homepage preview, the interest marks them in place.
   - If some are only on the projects page, it links there, filtered by the topic.
   - With no projects, the same two rules apply to experience entries.
   - With neither, it links to the blog filtered by the topic, if a published post has it.
   - Otherwise it stays plain text. */
import { urls } from './urls';

interface Tagged {
  id: string;
  topics: string[];
}

export interface Sources {
  projects: Tagged[];
  experience: Tagged[];
  /** Ids in the homepage previews. */
  shown: Set<string>;
  /** Topics used by at least one published post. */
  postTopics: Set<string>;
}

export type InterestTarget =
  { mark: 'projects' | 'experience'; ids: string[] } | { href: string } | undefined;

export function interestTarget(
  topic: string,
  { projects, experience, shown, postTopics }: Sources,
): InterestTarget {
  const projectIds = projects.filter((p) => p.topics.includes(topic)).map((p) => p.id);
  if (projectIds.length) {
    return projectIds.every((id) => shown.has(id))
      ? { mark: 'projects', ids: projectIds }
      : { href: urls.projects(topic) };
  }
  const entryIds = experience.filter((e) => e.topics.includes(topic)).map((e) => e.id);
  if (entryIds.length) {
    return entryIds.every((id) => shown.has(id))
      ? { mark: 'experience', ids: entryIds }
      : { href: urls.experience };
  }
  return postTopics.has(topic) ? { href: urls.blog(topic) } : undefined;
}
