import { describe, expect, it } from 'vitest';
import { isShown, postsAbout, readingTime } from '../../src/lib/blog';
import { issuerId, kindId, newestFirst as newestCredentials } from '../../src/lib/credentials';
import { monthYear, period, isoDate } from '../../src/lib/dates';
import { hasWriteup, homeTimeline, timeline } from '../../src/lib/experience';
import { homeProjects } from '../../src/lib/projects';
import { topicCounts } from '../../src/lib/topics';

const ref = (id: string) => ({ id });

describe('dates', () => {
  it('formats months and ranges', () => {
    expect(monthYear('2024-10')).toBe('Oct 2024');
    expect(period('2025-05', '2025-07')).toBe('May – Jul 2025');
    expect(period('2023-09', '2024-02')).toBe('Sep 2023 – Feb 2024');
    expect(period('2021-08')).toBe('Aug 2021 – present');
    expect(isoDate(new Date('2024-07-26'))).toBe('2024-07-26');
  });
});

describe('projects', () => {
  const p = (id: string, date: string, featured = false) => ({ id, data: { date, featured } });

  it('previews featured projects first, then the newest others', () => {
    const list = [p('old', '2020-01'), p('new', '2024-01'), p('mid', '2022-01'), p('star', '2019-01', true)];
    expect(homeProjects(list, 3).map((x) => x.id)).toEqual(['star', 'new', 'mid']);
  });
});

describe('topics', () => {
  it('counts items per interest, keeps the interests order, and drops unused ones', () => {
    const interests = [{ id: 'systems' }, { id: 'web' }, { id: 'mobile' }];
    const items = [
      { data: { topics: [ref('mobile'), ref('systems')] } },
      { data: { topics: [ref('mobile')] } },
    ];
    expect(topicCounts(interests, items)).toEqual([
      { id: 'systems', count: 1 },
      { id: 'mobile', count: 2 },
    ]);
  });
});

describe('experience', () => {
  const e = (id: string, kind: 'work' | 'education', start: string, end?: string, body?: string) => ({
    id,
    body,
    data: { kind, start, end },
  });
  const entries = [
    e('school', 'education', '2021-08'),
    e('intern', 'work', '2025-05', '2025-07', '\n## Role\n'),
    e('first', 'work', '2023-01', '2023-06'),
    e('now', 'work', '2025-09'),
  ];

  it('lists ongoing work first, then newest, then education', () => {
    expect(timeline(entries).map((x) => x.id)).toEqual(['now', 'intern', 'first', 'school']);
  });
  it('previews the two newest work entries and the newest education entry', () => {
    expect(homeTimeline(entries).map((x) => x.id)).toEqual(['now', 'intern', 'school']);
  });
  it('gives an entry a write-up page only when its file has a body', () => {
    expect(entries.filter(hasWriteup).map((x) => x.id)).toEqual(['intern']);
  });
});

describe('credentials', () => {
  it('lists newest first, and same-day credentials by title', () => {
    const c = (title: string, date: string) => ({
      data: { title, date: new Date(date), kind: 'x', issuer: 'y' },
    });
    const sorted = newestCredentials([
      c('B', '2023-10-04'),
      c('Old', '2020-01-01'),
      c('A', '2023-10-04'),
      c('New', '2024-07-26'),
    ]);
    expect(sorted.map((x) => x.data.title)).toEqual(['New', 'A', 'B', 'Old']);
  });
  it('makes short, stable filter values', () => {
    expect(kindId('Skill badge')).toBe('badge');
    expect(kindId('Certification')).toBe('certification');
    expect(issuerId('Google Cloud')).toBe('google-cloud');
  });
});

describe('blog', () => {
  const post = (draft: boolean, related: string[] = []) => ({
    data: { date: new Date(), draft, related: related.map(ref) },
  });

  it('shows drafts only while developing', () => {
    expect(isShown(post(true), true)).toBe(true);
    expect(isShown(post(true), false)).toBe(false);
    expect(isShown(post(false), false)).toBe(true);
  });
  it('reads at about 200 words a minute, at least one minute', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime('word '.repeat(600))).toBe(3);
    expect(readingTime('## Heading\n\n```c\n}\n```')).toBe(1);
  });
  it('finds the posts that name a project', () => {
    const posts = [post(false, ['geco']), post(false, ['kawaii-dash', 'geco']), post(false)];
    expect(postsAbout(posts, 'geco')).toHaveLength(2);
  });
});
