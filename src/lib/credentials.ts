/* Rules for credentials and their filters. */
import { slug } from './slug';

/** How many credentials the homepage previews before "All credentials". */
export const HOME_CREDENTIALS = 4;

interface Credential {
  data: { title: string; date: Date; kind: string; issuer: string };
}

/** Newest first; credentials earned the same day are listed by title. */
export const newestFirst = <C extends Credential>(credentials: C[]) =>
  [...credentials].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title),
  );

/** Filter value for a kind, kept short in the address: ?kind=badge rather than ?kind=skill-badge. */
export const kindId = (kind: string) => (kind === 'Skill badge' ? 'badge' : slug(kind));
export const issuerId = (issuer: string) => slug(issuer);
