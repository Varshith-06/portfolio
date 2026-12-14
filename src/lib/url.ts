// Every internal link goes through url(), so the site works at any base
// path ('/' on a user site or Vercel, '/portfolio' on a project site).
const RAW_BASE = import.meta.env.BASE_URL;
const BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;

export function url(path = '/'): string {
  const p = path.startsWith('/') ? path.slice(1) : path;
  return BASE + p;
}

/** The site root with its base, e.g. '/portfolio/'. */
export const ROOT = BASE;

/** Strips the base from a pathname: '/portfolio/work/vinu/' -> '/work/vinu/'. */
export function stripBase(pathname: string): string {
  if (BASE !== '/' && pathname.startsWith(BASE)) return `/${pathname.slice(BASE.length)}`;
  if (BASE !== '/' && `${pathname}/` === BASE) return '/';
  return pathname;
}

/** For print: the absolute address of an internal link, without the scheme.
 *  External links print their href directly, so they return undefined. */
export function printUrl(href: string): string | undefined {
  if (!href.startsWith('/')) return undefined;
  return new URL(href, import.meta.env.SITE).href.replace(/^https?:\/\//, '');
}
