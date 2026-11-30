import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/projects' }),
    schema: z.object({
      figure: z.enum(['sperax-walkpad-exploded', 'claude-terrarium', 'lg-input-switcher', 'android-credential-manager', 'software-foundry', 'gameup']),
      specs: z.array(z.object({ label: z.string(), value: z.string() })).max(8),
      steps: z.array(z.string()).max(8),
      site: z.string().url().optional(),
    }),
  }),
};
