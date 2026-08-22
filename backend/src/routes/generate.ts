import { Hono } from 'hono';
import { authMiddleware, getUser } from '../middleware/auth';
import { rateLimitMiddleware } from '../middleware/rateLimit';
import { validateBody, getValidatedBody } from '../middleware/validate';
import { GenerateRequestSchema, type GenerateRequest, type ProjectStatus } from '../types';
import {
  createProject,
  getProjectById,
  updateProjectStatus,
  updateProjectSectionStatus
} from '../services/supabase';
import { runLaunchPipeline } from '../services/orchestrator';

const launchRouter = new Hono();

// We temporarily disable auth checks for local testing since there's no auth flow setup in UI yet
// In production, uncomment the authMiddleware
// launchRouter.use('*', authMiddleware, rateLimitMiddleware);

// POST /api/launch
launchRouter.post(
  '/',
  validateBody(GenerateRequestSchema),
  async (c) => {
    try {
      const body = getValidatedBody<GenerateRequest>(c);
      
      // Extract userId from header
      const userId = c.req.header('X-User-Id') || '00000000-0000-0000-0000-000000000000';
      
      // Which sections to generate (default: all)
      const sections = body.sections || ['strategy', 'brand', 'landing', 'marketing', 'seo', 'pitch'];
      
      // Step 1: Create project with pending status
      const project = await createProject(
        userId,
        body.idea,
        body.competitors || []
      );

      // Start the pipeline in the background (fire and forget)
      runLaunchPipeline(project.id, userId, body.idea, body.competitors || [], sections)
        .then(() => updateProjectStatus(project.id, 'completed'))
        .catch(err => {
          console.error("Pipeline failed entirely:", err);
          updateProjectStatus(project.id, 'failed');
        });

      // Step 3: Return immediately with the project id
      return c.json({ project });
      
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 500);
      }
      return c.json({ error: 'Launch creation failed' }, 500);
    }
  }
);

// GET /api/launch/:id
launchRouter.get('/:id', async (c) => {
  const projectId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || '00000000-0000-0000-0000-000000000000';
  
  const project = await getProjectById(projectId, userId);
  
  if (!project) {
    // Try without userId filter for owner-agnostic access (e.g. SSE reconnect)
    return c.json({ error: 'Project not found' }, 404);
  }
  
  return c.json({ project });
});

// POST /api/launch/:id/regenerate
launchRouter.post('/:id/regenerate', async (c) => {
  const projectId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || '00000000-0000-0000-0000-000000000000';
  
  const body = await c.req.json();
  const section = body.section;
  
  if (!section) {
    return c.json({ error: 'Section is required' }, 400);
  }
  
  await updateProjectSectionStatus(projectId, section, 'running');
  
  // Note: For a real app, we'd trigger a specific generation task here.
  // For now, we mock a successful regeneration.
  setTimeout(async () => {
    await updateProjectSectionStatus(projectId, section, 'done');
  }, 2000);
  
  return c.json({ success: true, section, status: 'running' });
});

// GET /api/launch/:id/stream
launchRouter.get('/:id/stream', async (c) => {
  const projectId = c.req.param('id');
  
  return new Response(new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (eventType: string, data: any) => {
        try {
          controller.enqueue(encoder.encode(`event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch (e) {
          console.error("Error sending SSE event:", e);
        }
      };

      // Send initial connection event
      send('connected', { status: 'connected' });

      // Listen for project data updates
      const projectListener = (project: any) => {
        send('project', project);
      };

      // Listen for chat messages
      const chatListener = (msg: any) => {
        send('chat', msg);
      };

      const { projectEvents } = await import('../services/events');
      
      projectEvents.on(`project:${projectId}`, projectListener);
      projectEvents.on(`chat:${projectId}`, chatListener);

      // Handle client disconnect
      c.req.raw.signal.addEventListener('abort', () => {
        projectEvents.off(`project:${projectId}`, projectListener);
        projectEvents.off(`chat:${projectId}`, chatListener);
        try {
          controller.close();
        } catch (e) {}
      });
    }
  }), {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    }
  });
});

export default launchRouter;
