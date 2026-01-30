import { z } from 'zod';
import { insertRequestSchema, requests } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  requests: {
    create: {
      method: 'POST' as const,
      path: '/api/requests',
      input: insertRequestSchema,
      responses: {
        201: z.custom<typeof requests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  address: {
    lookup: {
      method: 'GET' as const,
      path: '/api/address-lookup',
      input: z.object({
        postcode: z.string(),
        housenumber: z.string(),
        houseletter: z.string().optional(),
        addition: z.string().optional(),
      }),
      responses: {
        200: z.object({
          street: z.string(),
          number: z.string(),
          postcode: z.string(),
          city: z.string(),
          year: z.number().optional(),
          area: z.number().optional(),
          usage: z.string().optional(),
          type: z.string().optional(),
        }),
        404: errorSchemas.notFound,
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
