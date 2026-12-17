import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    h1: z.string(),
    description: z.string(),
    code: z.string(), // e.g. YB-AR-001
    cluster: z.enum([
      'recommend',
      'packages',
      'routes',
      'ip',
      'ai',
      'clients',
      'troubleshooting'
    ]),
    clusterLabel: z.string(),
    articleType: z.enum(['pillar', 'topic', 'tutorial', 'troubleshooting']),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    answerFirst: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    readingTime: z.string().optional(),
    hasHowTo: z.boolean().default(false),
    howToSteps: z
      .array(
        z.object({
          name: z.string(),
          text: z.string()
        })
      )
      .optional(),
    faqs: z
      .array(
        z.object({
          q: z.string(),
          a: z.string()
        })
      )
      .default([]),
    relatedSlugs: z.array(z.string()).default([]),
    references: z.array(z.string()).default([])
  })
});

export const collections = { articles };
