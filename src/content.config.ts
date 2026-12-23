import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const servicos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/servicos' }),
  schema: z.object({
    title: z.string(),
    kicker: z.string(),
    summary: z.string(),
    order: z.number(),
    icon: z.enum(['web', 'software', 'device', 'design', 'strategy']),
    problems: z.array(z.string()),
    deliverables: z.array(z.string()),
    benefits: z.array(z.object({ title: z.string(), text: z.string() })),
  }),
});

const projetos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projetos' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string(),
      category: z.string(),
      year: z.number(),
      summary: z.string(),
      cover: image(),
      coverAlt: z.string(),
      // telas extras, mostradas largas depois do texto
      gallery: z
        .array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() }))
        .default([]),
      services: z.array(reference('servicos')).default([]),
      stack: z.array(z.string()).default([]),
      url: z.string().url().optional(),
      featured: z.boolean().default(false),
      order: z.number().default(100),
      draft: z.boolean().default(false),
    }),
});

const conteudos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/conteudos' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    type: z.enum(['Artigo', 'Insight', 'Estudo de caso']).default('Artigo'),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { servicos, projetos, conteudos };
