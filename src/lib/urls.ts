/* Every page address in one place, so a route can move without hunting for links. */

export const urls = {
  home: '/',
  projects: (topic?: string) => (topic ? `/projects?topic=${topic}` : '/projects'),
  project: (id: string) => `/projects/${id}`,
  experience: '/experience',
  experienceEntry: (id: string) => `/experience/${id}`,
  credentials: '/credentials',
  blog: (topic?: string) => (topic ? `/blog?topic=${topic}` : '/blog'),
  post: (id: string) => `/blog/${id}`,
};
