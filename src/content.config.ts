// Case study bodies. Structured data (title, metrics, links) stays in
// src/data/projects.ts; the MDX holds only the write-up.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const work = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/work' }),
  schema: z.object({
    /** One-paragraph summary shown under the page header. */
    summary: z.string(),
    /** Meta description for the page. */
    description: z.string().max(200),
  }),
});

export const collections = { work };
