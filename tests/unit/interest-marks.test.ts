import { describe, expect, it } from 'vitest';
import { entryTopics } from '../../src/lib/experience';
import { interestTarget, type Sources } from '../../src/lib/interest-marks';

const sources = (over: Partial<Sources> = {}): Sources => ({
  projects: [
    { id: 'geco', topics: ['mobile', 'cv-ai'] },
    { id: 'poker', topics: ['cv-ai'] },
    { id: 'old', topics: ['games'] },
  ],
  experience: [
    { id: 'intern', topics: ['web'] },
    { id: 'school', topics: ['web', 'desktop'] },
  ],
  shown: new Set(['geco', 'poker', 'intern', 'school']),
  postTopics: new Set(['reversing']),
  ...over,
});

describe('interestTarget', () => {
  it('marks the projects when all of them are in the preview', () => {
    expect(interestTarget('cv-ai', sources())).toEqual({ mark: 'projects', ids: ['geco', 'poker'] });
  });
  it('links to the filtered projects page when some are not shown', () => {
    expect(interestTarget('games', sources())).toEqual({ href: '/projects?topic=games' });
  });
  it('falls back to experience entries when no project has the topic', () => {
    expect(interestTarget('web', sources())).toEqual({ mark: 'experience', ids: ['intern', 'school'] });
    expect(interestTarget('web', sources({ shown: new Set(['intern']) }))).toEqual({ href: '/experience' });
  });
  it('then to the blog, and otherwise stays plain text', () => {
    expect(interestTarget('reversing', sources())).toEqual({ href: '/blog?topic=reversing' });
    expect(interestTarget('rust', sources())).toBeUndefined();
  });
});

describe('entryTopics', () => {
  it("joins an entry's own topics with its highlights', without repeats", () => {
    const ref = (id: string) => ({ id });
    const entry = {
      data: { topics: [ref('web')], highlights: [{ topics: [ref('web'), ref('dotnet')] }, { topics: [] }] },
    };
    expect(entryTopics(entry)).toEqual(['web', 'dotnet']);
  });
});
