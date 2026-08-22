import { Hono } from 'hono';
import { authMiddleware, getUser } from '../middleware/auth';
import { getProjectById } from '../services/supabase';
import type { StreamEvent } from '../types';

const streamRouter = new Hono();

// Apply auth middleware to all routes
streamRouter.use('*', authMiddleware);

// GET /stream/:projectId
streamRouter.get('/:projectId', async (c) => {
  const projectId = c.req.param('projectId');
  const user = getUser(c);

  if (!projectId) {
    return c.json({ error: 'Project ID is required' }, 400);
  }

  // Verify project belongs to user
  const project = await getProjectById(projectId, user.id);
  if (!project) {
    return c.json({ error: 'Project not found' }, 404);
  }

  // Set SSE headers
  c.header('Content-Type', 'text/event-stream');
  c.header('Cache-Control', 'no-cache');
  c.header('Connection', 'keep-alive');

  // Create a readable stream for SSE
  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: StreamEvent, data: any) => {
        controller.enqueue(`event: ${event}\n`);
        controller.enqueue(`data: ${JSON.stringify(data)}\n\n`);
      };

      try {
        // Emit validation event
        sendEvent('validation', { message: 'Request validated' });

        // Simulate progress based on project status
        if (project.status === 'pending') {
          sendEvent('validation', { message: 'Project pending generation' });
        } else if (project.status === 'running') {
          sendEvent('generating_brand', { message: 'Generating brand content...' });
          
          // Simulate delays for events
          await new Promise(resolve => setTimeout(resolve, 1000));
          sendEvent('generating_strategy', { message: 'Generating strategy...' });
          
          await new Promise(resolve => setTimeout(resolve, 1000));
          sendEvent('generating_logo', { message: 'Generating logo...' });
          
          await new Promise(resolve => setTimeout(resolve, 1000));
          sendEvent('saving', { message: 'Saving to database...' });
        } else if (project.status === 'completed') {
          sendEvent('completed', { 
            message: 'Generation completed',
            project 
          });
        } else if (project.status === 'failed') {
          sendEvent('error', { message: 'Generation failed' });
        }

        // Close connection after sending events
        controller.close();
      } catch (error) {
        sendEvent('error', { message: 'Stream error occurred' });
        controller.close();
      }
    },
  });

  return c.body(stream);
});

export default streamRouter;
