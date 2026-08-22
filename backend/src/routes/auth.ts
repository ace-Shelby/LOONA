import { Hono } from 'hono';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { User } from '../types';

const authRouter = new Hono();

// Validation schemas
const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// POST /auth/signup
authRouter.post('/signup', async (c) => {
  try {
    const body = await c.req.json();
    const validated = SignupSchema.parse(body);

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return c.json({ error: 'Supabase configuration missing' }, 500);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase.auth.signUp({
      email: validated.email,
      password: validated.password,
    });

    if (error) {
      return c.json({ error: error.message }, 400);
    }

    return c.json({
      user: data.user,
      session: data.session,
    });
  } catch (error) {
    if (error instanceof Error) {
      return c.json({ error: error.message }, 400);
    }
    return c.json({ error: 'Signup failed' }, 500);
  }
});

// POST /auth/login
authRouter.post('/login', async (c) => {
  try {
    const body = await c.req.json();
    const validated = LoginSchema.parse(body);

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return c.json({ error: 'Supabase configuration missing' }, 500);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: validated.email,
      password: validated.password,
    });

    if (error) {
      return c.json({ error: error.message }, 401);
    }

    return c.json({
      user: data.user,
      session: data.session,
    });
  } catch (error) {
    if (error instanceof Error) {
      return c.json({ error: error.message }, 400);
    }
    return c.json({ error: 'Login failed' }, 500);
  }
});

// GET /auth/me
authRouter.get('/me', async (c) => {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return c.json({ error: 'Supabase configuration missing' }, 500);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const user: User = {
      id: data.user.id,
      email: data.user.email || '',
    };

    return c.json({ user });
  } catch (error) {
    return c.json({ error: 'Failed to get user' }, 500);
  }
});

export default authRouter;
