import { Context, type Next } from 'hono';
import type { ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return async (c: Context, next: Next) => {
    try {
      const body = await c.req.json();
      const validated = schema.parse(body);
      
      // Attach validated data to context
      c.set('validatedBody', validated);
      
      await next();
    } catch (error) {
      if (error instanceof Error) {
        return c.json(
          {
            error: 'Validation failed',
            message: error.message,
          },
          400
        );
      }
      return c.json({ error: 'Validation failed' }, 400);
    }
  };
}

export function getValidatedBody<T>(c: Context): T {
  const body = c.get('validatedBody') as T;
  if (!body) {
    throw new Error('Validated body not found in context');
  }
  return body;
}
