export const SITE = {
  url: 'https://guhansensam.com',
  name: 'Guhan SenSam',
  fullName: 'Guhan Senthil Sambandam',
  title: 'Guhan SenSam — software for the hardware I own',
  description: 'I build apps, tools and odd bits of software for the hardware I own, and write research on the side.',
  email: 'me@guhansensam.com',
  github: 'https://github.com/Guhan-SenSam',
  linkedin: 'https://www.linkedin.com/in/guhan-sambandam',
  x: 'https://x.com/GSensam',
  githubUser: 'Guhan-SenSam',
  wakatimeUser: 'Guhan_SenSam',
} as const;

export type PageKind = 'home' | 'writeup' | '404';
export type SheetId = 'top' | 'tinkering' | 'shipped' | 'research' | 'record' | 'live' | 'contact';

/** `#id` on the home page, `/#id` on every other page. */
export function sheetHref(page: PageKind, id: string): string {
  return page === 'home' ? `#${id}` : `/#${id}`;
}
export function repoUrl(repo: string): string {
  return `${SITE.github}/${repo}`;
}
