import { Hono } from 'hono';
import { authMiddleware, getUser } from '../middleware/auth';
import { validateBody, getValidatedBody } from '../middleware/validate';
import { CreateProjectSchema, type CreateProject } from '../types';
import {
  createProject,
  getProjects,
  getProjectById,
  deleteProject,
} from '../services/supabase';

const projectsRouter = new Hono();

// Apply auth middleware to all routes
projectsRouter.use('*', authMiddleware);

// POST /projects
projectsRouter.post(
  '/',
  validateBody(CreateProjectSchema),
  async (c) => {
    try {
      const body = getValidatedBody<CreateProject>(c);
      const user = getUser(c);

      const project = await createProject(
        user.id,
        body.idea,
        body.competitors
      );

      return c.json({ project }, 201);
    } catch (error) {
      if (error instanceof Error) {
        return c.json({ error: error.message }, 500);
      }
      return c.json({ error: 'Failed to create project' }, 500);
    }
  }
);

// GET /projects
projectsRouter.get('/', async (c) => {
  try {
    const user = getUser(c);
    const projects = await getProjects(user.id);

    return c.json({ projects });
  } catch (error) {
    if (error instanceof Error) {
      return c.json({ error: error.message }, 500);
    }
    return c.json({ error: 'Failed to fetch projects' }, 500);
  }
});

// GET /projects/:id
projectsRouter.get('/:id', async (c) => {
  try {
    const projectId = c.req.param('id');
    const user = getUser(c);

    if (!projectId) {
      return c.json({ error: 'Project ID is required' }, 400);
    }

    const project = await getProjectById(projectId, user.id);

    if (!project) {
      return c.json({ error: 'Project not found' }, 404);
    }

    return c.json({ project });
  } catch (error) {
    if (error instanceof Error) {
      return c.json({ error: error.message }, 500);
    }
    return c.json({ error: 'Failed to fetch project' }, 500);
  }
});

// DELETE /projects/:id
projectsRouter.delete('/:id', async (c) => {
  try {
    const projectId = c.req.param('id');
    const user = getUser(c);

    if (!projectId) {
      return c.json({ error: 'Project ID is required' }, 400);
    }

    // Check if project belongs to user
    const project = await getProjectById(projectId, user.id);
    if (!project) {
      return c.json({ error: 'Project not found' }, 404);
    }

    await deleteProject(projectId);

    return c.json({ message: 'Project deleted successfully' });
  } catch (error) {
    if (error instanceof Error) {
      return c.json({ error: error.message }, 500);
    }
    return c.json({ error: 'Failed to delete project' }, 500);
  }
});

export default projectsRouter;
