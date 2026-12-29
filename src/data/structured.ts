// schema.org data for the home page, as JSON-LD in <head>: the same facts
// the page shows, for search engines and parsers. Nothing here should say
// something the visible page doesn't.
import { papers } from './papers';
import { site } from './site';
import { toolbox } from './toolbox';
import { ROOT } from '../lib/url';

const abs = (href: string) => new URL(href, import.meta.env.SITE).href;
const home = abs(ROOT);
const me = `${home}#person`;

const topics = ['Machine learning', 'LLM agents', 'LLM evaluation', 'Speech recognition', 'GPU programming'];

export const homeStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      '@id': home,
      url: home,
      name: site.title,
      description: site.description,
      inLanguage: 'en',
      mainEntity: { '@id': me },
    },
    {
      '@type': 'Person',
      '@id': me,
      name: site.name,
      url: home,
      description: site.description,
      affiliation: { '@type': 'CollegeOrUniversity', name: 'ABV-IIITM Gwalior' },
      knowsAbout: [...topics, ...toolbox.flatMap((row) => row.tools.split(', '))],
      sameAs: [site.github, site.linkedin],
    },
    ...papers.map((p) => ({
      '@type': 'ScholarlyArticle',
      '@id': `${home}#paper-${p.id}`,
      name: p.title,
      headline: p.title,
      author: p.authors.map((name, i) =>
        i === p.me ? { '@type': 'Person', '@id': me, name: site.name } : { '@type': 'Person', name },
      ),
      creativeWorkStatus: p.status === 'Preprint' ? p.venue : `${p.status}: ${p.venue}`,
      url: abs(p.links[0]!.href),
    })),
  ],
};
