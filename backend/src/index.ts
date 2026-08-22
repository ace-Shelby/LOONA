import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import authRouter from './routes/auth';
import projectsRouter from './routes/projects';
import launchRouter from './routes/generate';
import streamRouter from './routes/stream';
import { cleanupRateLimitStore } from './middleware/rateLimit';

const app = new Hono();

// Global middleware
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization', 'X-User-Id'],
}));
app.use('*', logger());

// Health check
app.get('/', (c) => {
  return c.json({
    name: 'Forge Backend',
    version: '1.0.0',
    status: 'healthy',
  });
});

// Route mounting
app.route('/auth', authRouter);
app.route('/projects', projectsRouter);
app.route('/api/launch', launchRouter);
app.route('/stream', streamRouter);

// Cleanup rate limit store every 5 minutes
setInterval(() => {
  cleanupRateLimitStore();
}, 5 * 60 * 1000);

// Start server
const port = parseInt(process.env.PORT || '3000');
console.log(`Server starting on port ${port}`);

export default {
  port,
  fetch: app.fetch,
};
