import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    short: z.string(),
    featured: z.boolean(),
    freelance: z.boolean().optional(),
    order: z.number(),
    role: z.string(),
    when: z.string(),
    outcome: z.string(),
    plain: z.string().optional(),
    summary: z.string(),
    stack: z.array(z.string()),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })),
    diagram: z.array(z.string()).optional(),
    flow: z.array(z.string()).optional(),
    stat: z.string().optional(),
    link: z.string().url().optional(),
    // Home card: plain title, before -> now, two numbers [value, label].
    card: z.object({ title: z.string(), before: z.string(), after: z.string(), nums: z.array(z.tuple([z.string(), z.string()])).length(2) }).optional(),
    // Case page: 2-3 line TL;DR (built, result, limit) and a meta row (used by, key constraint).
    tldr: z.array(z.tuple([z.string(), z.string()])).optional(),
    usedBy: z.string().optional(),
    // Case page: what the system connects to (inputs, its parts, what it talks to).
    context: z.object({ in: z.array(z.string()), parts: z.array(z.string()), out: z.array(z.string()) }).optional(),
    constraint: z.string().optional(),
  }),
});

export const collections = { work };
