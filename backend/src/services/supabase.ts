import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Project, ProjectStatus } from '../types';
import { v4 as uuidv4 } from 'uuid'; // need to add uuid if not present, but wait, crypto.randomUUID() is in bun
import { projectEvents } from './events';

let supabase: SupabaseClient | null = null;
let useMock = false;

// Mock database for local testing without API keys
const mockDb = new Map<string, Project>();

// In-memory store for sectionStatus (column doesn't exist in Supabase table)
const sectionStatusStore = new Map<string, Record<string, string>>();

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabase && !useMock) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.warn('⚠️ SUPABASE_URL missing. Falling back to IN-MEMORY Mock DB.');
      useMock = true;
      return null;
    }

    supabase = createClient(supabaseUrl, supabaseKey);
  }

  return supabase;
}

export async function createProject(
  userId: string,
  idea: string,
  competitors: string[]
): Promise<Project> {
  const client = getSupabaseClient();

  if (useMock || !client) {
    const id = crypto.randomUUID();
    const project: Project = {
      id,
      user_id: userId,
      idea,
      competitors,
      status: 'pending',
      sectionStatus: {},
      idea_analysis: null,
      branding: null,
      landing: null,
      pitch_deck: null,
      seo: null,
      marketing: null,
      logo_prompt: null,
      logo_url: null,
      created_at: new Date().toISOString(),
    };
    mockDb.set(id, project);
    return project;
  }

  const { data, error } = await client
    .from('projects')
    .insert({
      user_id: userId,
      idea,
      competitors,
      status: 'pending' as ProjectStatus,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create project: ${error.message}`);
  }

  sectionStatusStore.set(data.id, {});
  return { ...data, sectionStatus: {} } as Project;
}

export async function getProjects(userId: string): Promise<Project[]> {
  const client = getSupabaseClient();

  if (useMock || !client) {
    return Array.from(mockDb.values())
      .filter((p) => p.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch projects: ${error.message}`);
  }

  return (data as Project[]).map(p => ({
    ...p,
    sectionStatus: sectionStatusStore.get(p.id) || {},
  }));
}

export async function getProjectById(
  projectId: string,
  userId: string
): Promise<Project | null> {
  const client = getSupabaseClient();

  if (useMock || !client) {
    const project = mockDb.get(projectId);
    if (project && project.user_id === userId) {
      return project;
    }
    return null;
  }

  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    throw new Error(`Failed to fetch project: ${error.message}`);
  }

  return { ...data, sectionStatus: sectionStatusStore.get(data.id) || {} } as Project;
}

export async function updateProjectStatus(
  projectId: string,
  status: ProjectStatus
): Promise<void> {
  const client = getSupabaseClient();

  if (useMock || !client) {
    const project = mockDb.get(projectId);
    if (project) {
      project.status = status;
      mockDb.set(projectId, project);
      projectEvents.emit(`project:${projectId}`, project);
    }
    return;
  }

  const { error } = await client
    .from('projects')
    .update({ status })
    .eq('id', projectId);

  if (error) {
    throw new Error(`Failed to update project status: ${error.message}`);
  }

  const { data: updatedProject } = await client.from('projects').select('*').eq('id', projectId).single();
  if (updatedProject) projectEvents.emit(`project:${projectId}`, updatedProject);
}

export async function updateProjectSectionStatus(
  projectId: string,
  section: string,
  status: 'pending' | 'running' | 'done' | 'failed'
): Promise<void> {
  const client = getSupabaseClient();

  if (useMock || !client) {
    const project = mockDb.get(projectId);
    if (project) {
      if (!project.sectionStatus) project.sectionStatus = {};
      project.sectionStatus[section] = status;
      mockDb.set(projectId, project);
      projectEvents.emit(`project:${projectId}`, project);
    }
    return;
  }

  // sectionStatus is kept in memory, not in Supabase
  sectionStatusStore.set(projectId, {
    ...(sectionStatusStore.get(projectId) || {}),
    [section]: status,
  });

  // Still emit events for SSE
  const { data: updatedProject } = await client.from('projects').select('*').eq('id', projectId).single();
  if (updatedProject) {
    const withSection = { ...updatedProject, sectionStatus: sectionStatusStore.get(projectId) || {} };
    projectEvents.emit(`project:${projectId}`, withSection);
  }
}

export async function updateProject(
  projectId: string,
  updates: Partial<Project>
): Promise<void> {
  const client = getSupabaseClient();

  if (useMock || !client) {
    const project = mockDb.get(projectId);
    if (project) {
      Object.assign(project, updates);
      mockDb.set(projectId, project);
      projectEvents.emit(`project:${projectId}`, project);
    }
    return;
  }

  const { error } = await client
    .from('projects')
    .update(updates)
    .eq('id', projectId);

  if (error) {
    throw new Error(`Failed to update project: ${error.message}`);
  }

  const { data: updatedProject } = await client.from('projects').select('*').eq('id', projectId).single();
  if (updatedProject) {
    const withSection = { ...updatedProject, sectionStatus: sectionStatusStore.get(projectId) || {} };
    projectEvents.emit(`project:${projectId}`, withSection);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const client = getSupabaseClient();

  if (useMock || !client) {
    mockDb.delete(projectId);
    return;
  }

  const { error } = await client
    .from('projects')
    .delete()
    .eq('id', projectId);

  if (error) {
    throw new Error(`Failed to delete project: ${error.message}`);
  }
}
