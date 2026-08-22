import { GoogleGenerativeAI } from '@google/generative-ai';
import type { GeminiLaunchKit, GenerateRequest } from '../types';

let genAI: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY must be set');
    }

    genAI = new GoogleGenerativeAI(apiKey);
  }

  return genAI;
}

export async function generateStartupContent(
  request: GenerateRequest
): Promise<GeminiLaunchKit> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

  const prompt = `You are a world-class startup strategist, branding expert, and marketing consultant. Generate a complete launch kit for a startup idea.

Startup Idea: ${request.idea}
Competitors: ${request.competitors.join(', ')}

Return ONLY valid JSON with this exact structure:
{
  "idea_analysis": {
    "problem_statement": "Clear description of the problem being solved",
    "solution": "How your startup solves this problem",
    "unique_value_proposition": "What makes this startup unique",
    "target_audience": "Detailed description of target users",
    "competitor_gap": "What competitors are missing that you provide",
    "business_model": "How the startup makes money",
    "pricing_strategy": "Detailed pricing approach"
  },
  "branding": {
    "startup_name": "Memorable startup name",
    "tagline": "Catchy tagline",
    "brand_story": "Compelling brand narrative",
    "brand_personality": "Brand personality description",
    "color_palette": ["#hex1", "#hex2", "#hex3", "#hex4"],
    "typography_suggestions": ["font1", "font2"]
  },
  "landing": {
    "hero_title": "Attention-grabbing headline",
    "hero_subtitle": "Supporting subtitle",
    "cta_button": "Call-to-action text",
    "features": [
      {"title": "Feature 1", "description": "Description"},
      {"title": "Feature 2", "description": "Description"},
      {"title": "Feature 3", "description": "Description"},
      {"title": "Feature 4", "description": "Description"},
      {"title": "Feature 5", "description": "Description"},
      {"title": "Feature 6", "description": "Description"}
    ],
    "benefits": ["Benefit 1", "Benefit 2", "Benefit 3", "Benefit 4"],
    "faq": [
      {"question": "Question 1", "answer": "Answer 1"},
      {"question": "Question 2", "answer": "Answer 2"},
      {"question": "Question 3", "answer": "Answer 3"},
      {"question": "Question 4", "answer": "Answer 4"},
      {"question": "Question 5", "answer": "Answer 5"}
    ],
    "testimonials": [
      {"name": "Name 1", "role": "Role 1", "text": "Testimonial 1"},
      {"name": "Name 2", "role": "Role 2", "text": "Testimonial 2"},
      {"name": "Name 3", "role": "Role 3", "text": "Testimonial 3"}
    ]
  },
  "pitch_deck": {
    "slides": [
      {
        "title": "Cover",
        "subtitle": "Startup name and tagline",
        "bullet_points": ["Point 1", "Point 2"]
      },
      {
        "title": "Problem",
        "subtitle": "The problem you're solving",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Solution",
        "subtitle": "Your solution",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Market Opportunity",
        "subtitle": "Market size and potential",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Product",
        "subtitle": "Product details",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Business Model",
        "subtitle": "How you make money",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Competitor Analysis",
        "subtitle": "Competitive landscape",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Go-To-Market",
        "subtitle": "Marketing strategy",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Roadmap",
        "subtitle": "Future plans",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      },
      {
        "title": "Investment Ask",
        "subtitle": "Funding requirements",
        "bullet_points": ["Point 1", "Point 2", "Point 3"]
      }
    ]
  },
  "seo": {
    "meta_title": "SEO-optimized title (50-60 chars)",
    "meta_description": "SEO description (150-160 chars)",
    "url_slug": "url-friendly-slug",
    "seo_keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5", "keyword6", "keyword7", "keyword8", "keyword9", "keyword10", "keyword11", "keyword12", "keyword13", "keyword14", "keyword15"],
    "open_graph_title": "OG title",
    "open_graph_description": "OG description"
  },
  "marketing": {
    "instagram_caption": "Engaging Instagram caption with hashtags",
    "linkedin_post": "Professional LinkedIn post",
    "x_post": "Twitter/X post",
    "product_hunt_description": "Product Hunt launch description",
    "google_search_ad": "Google Search ad copy",
    "meta_ad_headline": "Meta/Facebook ad headline",
    "meta_ad_primary_text": "Meta/Facebook ad primary text",
    "cta": "Strong call-to-action"
  },
  "logo_prompt": {
    "prompt": "Detailed logo generation prompt for Pollinations AI including visual style, colors, symbolism, and minimal design direction"
  }
}

Do not include any markdown, explanations, or extra text. Return only the JSON.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean the response - remove markdown code blocks if present
    const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    const parsed = JSON.parse(cleanedText);

    // Validate with Zod schema
    const { GeminiLaunchKitSchema } = await import('../types');
    const validated = GeminiLaunchKitSchema.parse(parsed);

    return validated;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to generate content: ${error.message}`);
    }
    throw new Error('Failed to generate content: Unknown error');
  }
}
