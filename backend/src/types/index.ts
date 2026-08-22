import { z } from 'zod';

// Project Status
export type ProjectStatus = 'pending' | 'running' | 'completed' | 'failed';

// Database Schemas
export const ProjectSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  idea: z.string(),
  competitors: z.array(z.string()),
  idea_analysis: z.any().nullable(),
  branding: z.any().nullable(),
  landing: z.any().nullable(),
  pitch_deck: z.any().nullable(),
  seo: z.any().nullable(),
  marketing: z.any().nullable(),
  logo_prompt: z.string().nullable(),
  logo_url: z.string().nullable(),
  status: z.enum(['pending', 'running', 'completed', 'failed']),
  sectionStatus: z.record(z.enum(['pending', 'running', 'done', 'failed'])).optional(),
  created_at: z.string().datetime(),
});

export type Project = z.infer<typeof ProjectSchema>;

// Request Schemas
export const GenerateRequestSchema = z.object({
  idea: z.string().min(1, 'Idea is required'),
  competitors: z.array(z.string()).min(0),
  sections: z.array(z.string()).optional(),
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

export const CreateProjectSchema = z.object({
  idea: z.string().min(1, 'Idea is required'),
  competitors: z.array(z.string()).min(0),
});

export type CreateProject = z.infer<typeof CreateProjectSchema>;

// Phase 2 LaunchKit Schemas

// Idea Analysis
export const IdeaAnalysisSchema = z.object({
  problem_statement: z.string(),
  solution: z.string(),
  unique_value_proposition: z.string(),
  target_audience: z.string(),
  competitor_gap: z.string(),
  business_model: z.string(),
  pricing_strategy: z.string(),
});

export type IdeaAnalysis = z.infer<typeof IdeaAnalysisSchema>;

// Branding
export const BrandingSchema = z.object({
  startup_name: z.string(),
  tagline: z.string(),
  brand_story: z.string(),
  brand_personality: z.string(),
  color_palette: z.array(z.string()),
  typography_suggestions: z.array(z.string()),
});

export type Branding = z.infer<typeof BrandingSchema>;

// Landing Page
export const LandingSchema = z.object({
  hero_title: z.string(),
  hero_subtitle: z.string(),
  cta_button: z.string(),
  features: z.array(z.object({
    title: z.string(),
    description: z.string(),
  })),
  benefits: z.array(z.string()),
  faq: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })),
  testimonials: z.array(z.object({
    name: z.string(),
    role: z.string(),
    text: z.string(),
  })),
});

export type Landing = z.infer<typeof LandingSchema>;

// Pitch Deck Slide
export const PitchSlideSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  bullet_points: z.array(z.string()),
});

export type PitchSlide = z.infer<typeof PitchSlideSchema>;

// Pitch Deck
export const PitchDeckSchema = z.object({
  slides: z.array(PitchSlideSchema),
});

export type PitchDeck = z.infer<typeof PitchDeckSchema>;

// SEO Kit (Expanded)
export const SEOSchema = z.object({
  meta_title: z.string(),
  meta_description: z.string(),
  url_slug: z.string(),
  seo_keywords: z.array(z.string()),
  long_tail_keywords: z.array(z.string()),
  open_graph_title: z.string(),
  open_graph_description: z.string(),
  structured_data_type: z.string(), // e.g. "SoftwareApplication", "Product"
  h1_suggestion: z.string(),
  internal_linking_strategy: z.string(),
  content_topics: z.array(z.object({
    title: z.string(),
    keyword: z.string(),
    search_intent: z.string(), // informational, transactional, navigational
  })),
  technical_recommendations: z.array(z.string()),
  competitor_keywords: z.array(z.object({
    competitor: z.string(),
    keywords: z.array(z.string()),
    gap_opportunity: z.string(),
  })),
});

export type SEO = z.infer<typeof SEOSchema>;

// Marketing Kit (Expanded)
export const MarketingSchema = z.object({
  // Social Platforms
  instagram_caption: z.string(),
  instagram_story_ideas: z.array(z.string()),
  linkedin_post: z.string(),
  x_post: z.string(),
  x_thread: z.array(z.string()),
  tiktok_hook: z.string(),
  reddit_post: z.string(),
  // Paid Ads
  google_search_ad: z.string(),
  google_display_headline: z.string(),
  google_display_description: z.string(),
  meta_ad_headline: z.string(),
  meta_ad_primary_text: z.string(),
  meta_ad_variations: z.array(z.object({
    headline: z.string(),
    text: z.string(),
    audience: z.string(),
  })),
  // Launch Channels
  product_hunt_description: z.string(),
  product_hunt_tagline: z.string(),
  email_subject_lines: z.array(z.string()),
  email_body_preview: z.string(),
  press_pitch: z.string(),
  // Strategy
  cta: z.string(),
  launch_channels: z.array(z.object({
    channel: z.string(),
    priority: z.string(), // high, medium, low
    rationale: z.string(),
    budget_suggestion: z.string(),
  })),
});

export type Marketing = z.infer<typeof MarketingSchema>;

// Logo Prompt
export const LogoPromptSchema = z.object({
  prompt: z.string(),
});

export type LogoPrompt = z.infer<typeof LogoPromptSchema>;

// Complete LaunchKit
export const LaunchKitSchema = z.object({
  idea_analysis: IdeaAnalysisSchema,
  branding: BrandingSchema,
  landing: LandingSchema,
  pitch_deck: PitchDeckSchema,
  seo: SEOSchema,
  marketing: MarketingSchema,
  logo_prompt: LogoPromptSchema,
});

export type LaunchKit = z.infer<typeof LaunchKitSchema>;

// Gemini Response Schema (Phase 2)
export const GeminiLaunchKitSchema = LaunchKitSchema;

export type GeminiLaunchKit = z.infer<typeof GeminiLaunchKitSchema>;

// User Schema
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
});

export type User = z.infer<typeof UserSchema>;

// Hono Context Extensions
export interface Env {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  SUPABASE_SECRET_KEY: string;
  SUPABASE_JWKS_URL: string;
  GEMINI_API_KEY: string;
  PORT: string;
}

export interface AuthContext {
  user: User;
}

// Stream Events
export type StreamEvent = 
  | 'validation'
  | 'generating_brand'
  | 'generating_strategy'
  | 'generating_logo'
  | 'saving'
  | 'completed'
  | 'error';
