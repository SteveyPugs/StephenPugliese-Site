import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/insights' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string(),
      publishedAt: z.coerce.date(),
      category: z.enum(['Engineering leadership', 'AI & platforms', 'Software engineering']),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(true),
      linkedinCaption: z.string().trim().min(1).max(2800).optional(),
      linkedinPublish: z.boolean().default(false),
    })
    .refine((data) => !data.linkedinPublish || !!data.linkedinCaption, {
      message: 'A LinkedIn caption is required when linkedinPublish is true',
      path: ['linkedinCaption'],
    }),
});

export const collections = { insights };
