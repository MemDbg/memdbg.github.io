/* Rules for listing projects. */

/** How many projects the homepage previews before "All projects". */
const HOME_PROJECTS = 3;

interface Project {
  data: { date: string; featured: boolean };
}

/** Newest first. */
export const newestFirst = <P extends Project>(projects: P[]) =>
  [...projects].sort((a, b) => b.data.date.localeCompare(a.data.date));

/** The homepage preview: featured projects first (newest first), then the newest others fill the rest. */
export const homeProjects = <P extends Project>(projects: P[], count = HOME_PROJECTS) => {
  const all = newestFirst(projects);
  return [...all.filter((p) => p.data.featured), ...all.filter((p) => !p.data.featured)].slice(0, count);
};
