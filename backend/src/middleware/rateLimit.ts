import { Context, type Next } from 'hono';
import { getUser } from './auth';

// In-memory rate limit store (for production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT = 10; // 10 requests per minute
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute in milliseconds

export async function rateLimitMiddleware(c: Context, next: Next) {
  try {
    const user = getUser(c);
    const userId = user.id;
    const now = Date.now();

    // Get or create user's rate limit entry
    let userLimit = rateLimitStore.get(userId);

    if (!userLimit || now > userLimit.resetTime) {
      // Reset or create new entry
      userLimit = {
        count: 1,
        resetTime: now + RATE_LIMIT_WINDOW,
      };
      rateLimitStore.set(userId, userLimit);
    } else {
      // Increment count
      userLimit.count++;
      rateLimitStore.set(userId, userLimit);

      // Check if exceeded
      if (userLimit.count > RATE_LIMIT) {
        const resetInSeconds = Math.ceil((userLimit.resetTime - now) / 1000);
        return c.json(
          {
            error: 'Rate limit exceeded',
            message: `Too many requests. Try again in ${resetInSeconds} seconds.`,
            resetAt: userLimit.resetTime,
          },
          429
        );
      }
    }

    // Add rate limit headers
    c.header('X-RateLimit-Limit', RATE_LIMIT.toString());
    c.header('X-RateLimit-Remaining', (RATE_LIMIT - userLimit.count).toString());
    c.header('X-RateLimit-Reset', userLimit.resetTime.toString());

    await next();
  } catch (error) {
    // If user is not authenticated, skip rate limiting
    await next();
  }
}

// Cleanup function to remove expired entries (call periodically)
export function cleanupRateLimitStore() {
  const now = Date.now();
  for (const [userId, data] of rateLimitStore.entries()) {
    if (now > data.resetTime) {
      rateLimitStore.delete(userId);
    }
  }
}
