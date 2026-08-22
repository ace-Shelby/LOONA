import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Context, type Next } from 'hono';
import type { User, AuthContext } from '../types';

let supabase: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');
    }

    supabase = createClient(supabaseUrl, supabaseKey);
  }

  return supabase;
}

export async function authMiddleware(c: Context, next: Next) {
  // Support for anonymous local sessions
  const anonymousUserId = c.req.header('X-User-Id');
  if (anonymousUserId) {
    const user: User = { id: anonymousUserId, email: 'anonymous@local' };
    c.set('user', user);
    await next();
    return;
  }

  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized: Missing or invalid Authorization header' }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.getUser(token);

    if (error || !data.user) {
      console.error('Auth error:', error);
      return c.json({ error: 'Unauthorized: Invalid token', details: error?.message }, 401);
    }

    const user: User = {
      id: data.user.id,
      email: data.user.email || '',
    };

    // Attach user to context
    c.set('user', user);

    await next();
  } catch (error) {
    return c.json({ error: 'Unauthorized: Authentication failed' }, 401);
  }
}

// Helper to get user from context
export function getUser(c: Context): User {
  const user = c.get('user') as User;
  if (!user) {
    throw new Error('User not found in context');
  }
  return user;
}
