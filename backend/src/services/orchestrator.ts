import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { StateGraph, START, END, Annotation } from '@langchain/langgraph';
import { z } from 'zod';
import {
  IdeaAnalysisSchema,
  BrandingSchema,
  LandingSchema,
  PitchDeckSchema,
  SEOSchema,
  MarketingSchema,
  type Project
} from '../types';
import { updateProjectSectionStatus, updateProject, getProjectById } from './supabase';
import { projectEvents } from './events';

const useMockAi = !(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY);

if (useMockAi) {
  console.warn('⚠️ GEMINI_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY missing. LangGraph will run with MOCK AI responses.');
}

const getModel = () => google('gemini-3.6-flash');

const MOCK_DELAY = 1500;
const simulateDelay = () => new Promise(res => setTimeout(res, MOCK_DELAY));

// Helper to emit chat messages via SSE
function emitChatMessage(projectId: string, text: string) {
  projectEvents.emit(`chat:${projectId}`, { type: 'chat', text, timestamp: Date.now() });
}

// Define the Graph State
const GraphState = Annotation.Root({
  projectId: Annotation<string>(),
  userId: Annotation<string>(),
  idea: Annotation<string>(),
  competitors: Annotation<string[]>(),
  context: Annotation<string>(),
  sections: Annotation<string[]>(),
});

// ─── STRATEGY NODE ───
async function generateStrategyNode(state: typeof GraphState.State) {
  const { projectId, idea, competitors } = state;
  await updateProjectSectionStatus(projectId, 'strategy', 'running');
  emitChatMessage(projectId, '🔍 Analyzing your idea — identifying ICP, market gaps, and positioning...');

  try {
    let ideaAnalysis;
    if (useMockAi) {
      await simulateDelay();
      ideaAnalysis = {
        problem_statement: "Students in India struggle to eat healthy on tight budgets.",
        solution: "An AI-powered weekly meal planner with budget-friendly, local ingredient menus.",
        unique_value_proposition: "The only meal planner built for Indian college students: ₹-aware and campus-ready.",
        target_audience: "Indian college students (18–24) in hostels, spending ₹2,000–₹5,000/month on food.",
        competitor_gap: "Existing planners (EatThisMuch, Mealime) are US-centric with irrelevant ingredients and prices.",
        business_model: "Freemium SaaS — free basic plans, premium ₹99/mo with grocery delivery and nutrition tracking.",
        pricing_strategy: "Free tier for adoption; ₹99/month premium. Annual plan at ₹799 (33% savings)."
      };
    } else {
      const result = await generateObject({
        model: getModel(),
        schema: IdeaAnalysisSchema,
        prompt: `You are a world-class startup strategist. Analyze this startup idea with precision.

IDEA: ${idea}
COMPETITORS: ${competitors.length > 0 ? competitors.join(', ') : 'Identify likely competitors'}

For each field, be specific and data-informed:
- problem_statement: The SPECIFIC pain point in 2-3 sentences.
- solution: HOW this product solves it differently.
- unique_value_proposition: One hero-worthy sentence.
- target_audience: Demographics, psychographics, spending behavior.
- competitor_gap: Name 2-3 competitors and what they're missing.
- business_model: Revenue model with pricing tiers.
- pricing_strategy: Specific price points with justification.`
      });
      ideaAnalysis = result.object;
    }

    await updateProject(projectId, { idea_analysis: ideaAnalysis });
    await updateProjectSectionStatus(projectId, 'strategy', 'done');
    emitChatMessage(projectId, '✅ Strategy complete — positioning and pricing locked in.');

    return {
      context: `Idea: ${idea}\nCompetitors: ${competitors.join(', ')}\nStrategy:\n${JSON.stringify(ideaAnalysis)}`
    };
  } catch (error) {
    console.error("Strategy failed:", error);
    await updateProjectSectionStatus(projectId, 'strategy', 'failed');
    emitChatMessage(projectId, '❌ Strategy generation failed.');
    throw error;
  }
}

// ─── BRAND NODE (single API call — no separate logo prompt) ───
async function generateBrandNode(state: typeof GraphState.State) {
  const { projectId, context } = state;
  await updateProjectSectionStatus(projectId, 'brand', 'running');
  emitChatMessage(projectId, '🎨 Crafting brand identity — name, tagline, palette, typography...');

  try {
    let branding;
    if (useMockAi) {
      await simulateDelay();
      branding = {
        startup_name: "MealMap", tagline: "Eat smart. Spend less. Campus-ready.",
        brand_story: "Born in a hostel common room where three friends realized they spent more on junk food than rent.",
        brand_personality: "Friendly, practical, and a little cheeky.",
        color_palette: ["#FF6B35", "#004E89", "#1B998B", "#F5F5F5"],
        typography_suggestions: ["Inter", "DM Sans"]
      };
    } else {
      const result = await generateObject({
        model: getModel(),
        schema: BrandingSchema,
        prompt: `You are a brand identity designer. Create a cohesive brand identity.

CONTEXT: ${context}

Requirements:
- startup_name: Memorable, modern, 2 syllables preferred.
- tagline: 6-10 words max.
- brand_story: 3-4 sentences origin story.
- brand_personality: Communication tone and 3 adjectives.
- color_palette: Exactly 4 hex colors (primary, secondary, accent, neutral). Modern and premium.
- typography_suggestions: 2 Google Fonts (heading + body).`
      });
      branding = result.object;
    }

    // Construct logo prompt deterministically (no extra API call)
    const logo_prompt = `Minimal modern geometric logo mark for ${branding.startup_name}, using colors ${branding.color_palette[0]} and ${branding.color_palette[1]}, flat design, clean lines, white background, centered, professional, vector-style`;
    const logo_url = `https://image.pollinations.ai/prompt/${encodeURIComponent(logo_prompt)}?width=1024&height=1024&nologo=true`;

    await updateProject(projectId, { branding, logo_prompt, logo_url });
    await updateProjectSectionStatus(projectId, 'brand', 'done');
    emitChatMessage(projectId, `✅ Brand kit ready — "${branding.startup_name}" with palette and fonts.`);
    return {};
  } catch (error) {
    console.error("Brand failed:", error);
    await updateProjectSectionStatus(projectId, 'brand', 'failed');
    emitChatMessage(projectId, '❌ Brand kit generation failed.');
    return {};
  }
}

// ─── LANDING NODE ───
async function generateLandingNode(state: typeof GraphState.State) {
  const { projectId, context } = state;
  await updateProjectSectionStatus(projectId, 'landing', 'running');
  emitChatMessage(projectId, '📄 Writing landing page — hero, features, CTA, testimonials...');

  try {
    let landing;
    if (useMockAi) {
      await simulateDelay();
      landing = {
        hero_title: "Stop guessing what to eat. Start eating smart.",
        hero_subtitle: "AI-powered weekly meal plans for Indian college students — budget-friendly and campus-ready.",
        cta_button: "Build My Free Meal Plan →",
        features: [
          { title: "₹-Aware Planning", description: "Every meal fits your budget." },
          { title: "Local Ingredients", description: "Plans use sabzi, dal, rice — not avocado toast." },
          { title: "Quick Recipes", description: "15-minute recipes for hostel kitchens." },
          { title: "Smart Grocery List", description: "Auto-generated shopping list grouped by section." },
        ],
        benefits: ["Save ₹800/month on food", "Eat balanced meals daily", "Zero meal planning effort", "Reduce food waste by 40%"],
        faq: [
          { question: "Is it free?", answer: "Yes! Basic weekly plans are free. Premium is ₹99/month." },
          { question: "Does it work for vegetarians?", answer: "Absolutely. Veg, vegan, Jain, and allergen filters available." },
        ],
        testimonials: [
          { name: "Priya S.", role: "IIT Delhi", text: "MealMap made it easy to plan healthy meals on my hostel budget." },
          { name: "Rohan P.", role: "BITS Pilani", text: "The grocery list alone saves me 2 hours a week." },
        ]
      };
    } else {
      const result = await generateObject({
        model: getModel(),
        schema: LandingSchema,
        prompt: `You are a conversion copywriter. Write landing page copy.

CONTEXT: ${context}

Requirements:
- hero_title: 8-12 words, creates clarity + curiosity.
- hero_subtitle: 15-25 words expanding on the hero.
- cta_button: 3-6 words, action-oriented with → arrow.
- features: 4-6 features, each with punchy title and benefit description.
- benefits: 4 quantified benefits with numbers.
- faq: 3-5 FAQs addressing real objections.
- testimonials: 2-3 with name, role, and specific testimonial.`
      });
      landing = result.object;
    }

    await updateProject(projectId, { landing });
    await updateProjectSectionStatus(projectId, 'landing', 'done');
    emitChatMessage(projectId, '✅ Landing page copy ready.');
    return {};
  } catch (error) {
    console.error("Landing failed:", error);
    await updateProjectSectionStatus(projectId, 'landing', 'failed');
    emitChatMessage(projectId, '❌ Landing page generation failed.');
    return {};
  }
}

// ─── MARKETING NODE (Expanded) ───
async function generateMarketingNode(state: typeof GraphState.State) {
  const { projectId, context } = state;
  await updateProjectSectionStatus(projectId, 'marketing', 'running');
  emitChatMessage(projectId, '📢 Building comprehensive campaign — social, paid, email, PR...');

  try {
    let marketing;
    if (useMockAi) {
      await simulateDelay();
      marketing = {
        instagram_caption: "Your hostel budget shouldn't mean bad food. 🍛\n\nMealMap builds weekly meal plans that fit your wallet AND your nutrition goals.\n\nIndian ingredients. Student prices. Zero effort.\n\nTry it free → link in bio\n\n#StudentLife #MealPrep #CollegeFood #HealthyEating #BudgetMeals #HostelLife",
        instagram_story_ideas: [
          "Poll: 'What did you eat for breakfast today?' → reveal stats about students skipping meals",
          "Before/After: ₹200 grocery haul → 5 meals prepared with MealMap",
          "Countdown: 'Launch week! Swipe up to join 500+ students eating smarter'"
        ],
        linkedin_post: "I used to spend ₹4,000/month on food in college — mostly Maggi and Swiggy.\n\nThen I realized: the problem isn't money. It's planning.\n\nThat's why we built MealMap — an AI meal planner for Indian college students.\n\n→ Budget-aware (set your weekly limit)\n→ Local ingredients (no quinoa bowls)\n→ 15-min recipes (hostel kitchen friendly)\n→ Auto grocery lists\n\nWe're live and free. Would love your feedback.",
        x_post: "College students spend 40% of their budget on food but skip breakfast daily.\n\nWe built MealMap — AI meal plans for ₹50/day.\n\nFree. mealmap.in",
        x_thread: [
          "🧵 We surveyed 500 college students about food. The results were shocking:",
          "60% skip breakfast daily. Not because they're busy — because they don't know what to cook.",
          "Average student wastes ₹800/month on unplanned Swiggy orders. That's ₹9,600/year.",
          "Existing meal planners? All US-centric. Try finding a plan with dal, sabzi, and roti.",
          "So we built @MealMap — AI meal plans designed for Indian students. Budget-aware. Local ingredients. 15-min recipes.\n\nTry it free → mealmap.in"
        ],
        tiktok_hook: "POV: You're a college student who just discovered you can eat healthy for ₹50/day 🤯",
        reddit_post: "I built a free AI meal planner for Indian college students [Show HN]\n\nHey r/india! We built MealMap because we were tired of eating Maggi 5 days a week in our hostel. It creates weekly meal plans using local ingredients, fits your budget, and generates grocery lists. Free to use, no signup needed. Would love feedback from fellow students!",
        google_search_ad: "Healthy Meal Plans for Students | MealMap — Free AI meal planning for college students. Budget-friendly Indian recipes.",
        google_display_headline: "Eat Healthy on a Student Budget",
        google_display_description: "AI-powered meal plans with Indian recipes. Auto grocery lists. Free for students.",
        meta_ad_headline: "Eat Better on a Student Budget",
        meta_ad_primary_text: "Tired of Maggi every night? MealMap builds weekly meal plans that fit your hostel budget — with real Indian recipes in 15 minutes. Free to try.",
        meta_ad_variations: [
          { headline: "Stop Wasting Money on Swiggy", text: "Plan your meals for the week in 30 seconds. Save ₹800/month.", audience: "College students 18-24, food delivery app users" },
          { headline: "Hostel Food Doesn't Have to Suck", text: "15-minute recipes with ingredients you can buy near campus. MealMap plans it all.", audience: "Hostel residents, health-conscious students" },
          { headline: "Your Mom Would Approve This App", text: "Balanced nutrition, home-style Indian meals, within your budget. Try MealMap free.", audience: "Parents of college students, family-oriented" }
        ],
        product_hunt_description: "MealMap is an AI-powered weekly meal planner built for Indian college students. Set your budget, dietary preferences, and kitchen constraints — get a complete week of meals with recipes and grocery lists. Built by students, for students.",
        product_hunt_tagline: "AI meal plans for Indian college students — budget-friendly & campus-ready",
        email_subject_lines: [
          "Your weekly meal plan is ready 🍛",
          "How to eat healthy for ₹50/day in college",
          "Stop wasting money on food — here's your plan",
          "[MealMap] Your personalized meal plan for this week"
        ],
        email_body_preview: "Hey {{first_name}}!\n\nYour weekly meal plan is ready. This week includes 7 breakfasts, 7 lunches, and 7 dinners — all within your ₹{{budget}} budget.\n\nHighlight: Try the Paneer Bhurji on Tuesday — it takes 12 minutes and costs ₹35.\n\n→ View your plan\n→ Download grocery list\n\nHappy eating,\nTeam MealMap",
        press_pitch: "Subject: Indian college students waste ₹9,600/year on unplanned food — MealMap fixes that\n\nHi {{journalist_name}},\n\nWe just launched MealMap, an AI meal planner built specifically for Indian college students. In our survey of 500 students, 60% skip breakfast daily and the average student wastes ₹800/month on impulse food orders.\n\nMealMap creates budget-aware weekly meal plans using local Indian ingredients, with 15-minute recipes designed for hostel kitchens. We have 500 waitlist signups and 68% weekly retention in beta.\n\nWould love to share more details or set up a quick demo.",
        cta: "Build My Free Meal Plan →",
        launch_channels: [
          { channel: "Instagram Reels", priority: "high", rationale: "Highest engagement for Gen Z food content. Visual format perfect for recipe demos.", budget_suggestion: "₹15,000/month for promoted reels" },
          { channel: "WhatsApp Groups", priority: "high", rationale: "Primary communication channel for Indian college students. Viral loop potential.", budget_suggestion: "₹0 (organic)" },
          { channel: "Product Hunt", priority: "medium", rationale: "Tech-savvy early adopter audience. Good for initial traction and press.", budget_suggestion: "₹0 (organic)" },
          { channel: "Google Search Ads", priority: "medium", rationale: "Capture intent-based searches for meal planning and student food.", budget_suggestion: "₹20,000/month" },
          { channel: "College Fest Sponsorships", priority: "low", rationale: "Brand awareness at scale. High cost but concentrated target audience.", budget_suggestion: "₹50,000 per event" }
        ]
      };
    } else {
      const result = await generateObject({
        model: getModel(),
        schema: MarketingSchema,
        prompt: `You are a full-stack growth marketer who has scaled 10+ startups from 0 to 100K users.

TASK: Create a comprehensive, multi-channel marketing campaign.

CONTEXT: ${context}

Generate ALL of the following with platform-native copy:
SOCIAL:
- instagram_caption: 150-200 words, hook + emojis + CTA + 5-8 hashtags
- instagram_story_ideas: 3 story concepts with interactive elements (polls, countdowns, swipe-ups)
- linkedin_post: 150-200 words, professional with → bullets
- x_post: Under 280 chars, punchy
- x_thread: 5-tweet thread telling a data-driven story about the problem → solution
- tiktok_hook: One-liner TikTok opening hook (POV format)
- reddit_post: Show HN / subreddit-appropriate launch post

PAID ADS:
- google_search_ad: Under 90 chars headline + description
- google_display_headline: 5-8 words for display network
- google_display_description: 15-20 words
- meta_ad_headline: 5-8 words
- meta_ad_primary_text: 2-3 sentences
- meta_ad_variations: 3 variations with different headlines, copy, and target audiences

LAUNCH:
- product_hunt_description: 50-80 words
- product_hunt_tagline: Under 60 chars
- email_subject_lines: 4 email subject lines for launch sequence
- email_body_preview: Full launch email with personalization tokens
- press_pitch: Email pitch to a tech journalist

STRATEGY:
- cta: 3-6 words with → arrow
- launch_channels: 5 channels ranked by priority with rationale and budget suggestions`
      });
      marketing = result.object;
    }

    await updateProject(projectId, { marketing });
    await updateProjectSectionStatus(projectId, 'marketing', 'done');
    emitChatMessage(projectId, '✅ Full campaign ready — social, paid, email, and PR.');
    return {};
  } catch (error) {
    console.error("Marketing failed:", error);
    await updateProjectSectionStatus(projectId, 'marketing', 'failed');
    emitChatMessage(projectId, '❌ Marketing generation failed.');
    return {};
  }
}

// ─── SEO NODE (Expanded) ───
async function generateSEONode(state: typeof GraphState.State) {
  const { projectId, context } = state;
  await updateProjectSectionStatus(projectId, 'seo', 'running');
  emitChatMessage(projectId, '🔎 Building comprehensive SEO strategy — keywords, content, technical audit...');

  try {
    let seo;
    if (useMockAi) {
      await simulateDelay();
      seo = {
        meta_title: "MealMap — AI Meal Plans for Indian College Students",
        meta_description: "Free AI-powered weekly meal planner for Indian college students. Budget-friendly recipes, local ingredients, auto grocery lists. Start free today.",
        url_slug: "mealmap-ai-meal-planner",
        seo_keywords: ["meal planner for students", "Indian meal plan app", "budget meal planning India", "college student meal prep", "hostel food planner", "cheap healthy meals India", "weekly meal plan generator", "student diet plan", "AI meal planner", "campus meal planner", "affordable meal planning", "Indian recipe planner"],
        long_tail_keywords: ["best meal planner for Indian college students", "how to eat healthy on a student budget in India", "weekly meal plan for hostel students", "AI powered meal planning app India", "cheap healthy recipes for college students India", "budget friendly Indian diet plan for students"],
        open_graph_title: "MealMap — Eat Smart on a Student Budget",
        open_graph_description: "AI-powered weekly meal plans with Indian recipes, budget tracking, and auto grocery lists. Built for students.",
        structured_data_type: "SoftwareApplication",
        h1_suggestion: "AI Meal Plans Built for Indian College Students",
        internal_linking_strategy: "Hub-and-spoke model: Main landing page links to /features, /pricing, /recipes, /blog. Each recipe post links back to the meal planner CTA. Blog content targets informational keywords and links to transactional pages.",
        content_topics: [
          { title: "10 Hostel-Friendly Recipes Under ₹50", keyword: "hostel recipes cheap", search_intent: "informational" },
          { title: "How to Meal Prep on a Student Budget", keyword: "meal prep student budget India", search_intent: "informational" },
          { title: "MealMap vs Manual Planning: Which Saves More?", keyword: "AI meal planner vs manual", search_intent: "transactional" },
          { title: "Complete Nutrition Guide for College Students", keyword: "nutrition guide college students India", search_intent: "informational" },
          { title: "Best Budget Grocery Lists for Hostel Students", keyword: "budget grocery list hostel", search_intent: "transactional" }
        ],
        technical_recommendations: [
          "Implement lazy loading for recipe images to improve Core Web Vitals LCP score",
          "Add structured data (JSON-LD) for SoftwareApplication schema on the homepage",
          "Create an XML sitemap with priority weights: homepage (1.0), features (0.8), blog posts (0.6)",
          "Enable gzip compression and use CDN for static assets to reduce TTFB below 200ms",
          "Add canonical URLs to prevent duplicate content from query parameter variations",
          "Implement breadcrumb navigation with schema markup for improved SERP snippets"
        ],
        competitor_keywords: [
          { competitor: "EatThisMuch", keywords: ["automatic meal planner", "calorie based meal plan", "meal plan generator"], gap_opportunity: "No Indian food support — target 'Indian meal planner' cluster" },
          { competitor: "HealthifyMe", keywords: ["calorie counter India", "diet plan app", "Indian diet tracker"], gap_opportunity: "Fitness-focused, not budget-aware — own 'student budget meal planning'" },
          { competitor: "Meal Prep Sunday (Reddit)", keywords: ["weekly meal prep", "batch cooking recipes", "meal prep ideas"], gap_opportunity: "Community-driven, no automation — position as 'automated meal prep for students'" }
        ]
      };
    } else {
      const result = await generateObject({
        model: getModel(),
        schema: SEOSchema,
        prompt: `You are an expert SEO strategist who has ranked 50+ products on page 1.

TASK: Create a comprehensive SEO strategy.

CONTEXT: ${context}

Generate ALL fields:
- meta_title: 50-60 chars, brand + primary keyword
- meta_description: 150-160 chars with CTA
- url_slug: 3-5 words, lowercase, hyphenated
- seo_keywords: 12 keywords (head + mid-tail)
- long_tail_keywords: 6 long-tail (4+ words, high intent)
- open_graph_title: 40-60 chars
- open_graph_description: 100-150 chars
- structured_data_type: Most relevant schema.org type
- h1_suggestion: Primary H1 for landing page
- internal_linking_strategy: 2-3 sentences about site architecture
- content_topics: 5 blog post ideas with target keyword and search intent
- technical_recommendations: 6 technical SEO improvements
- competitor_keywords: 3 competitors with their keywords and gap opportunities`
      });
      seo = result.object;
    }

    await updateProject(projectId, { seo });
    await updateProjectSectionStatus(projectId, 'seo', 'done');
    emitChatMessage(projectId, `✅ SEO strategy ready — ${(seo.seo_keywords?.length || 0) + (seo.long_tail_keywords?.length || 0)} keywords, ${seo.content_topics?.length || 0} content ideas.`);
    return {};
  } catch (error) {
    console.error("SEO failed:", error);
    await updateProjectSectionStatus(projectId, 'seo', 'failed');
    emitChatMessage(projectId, '❌ SEO generation failed.');
    return {};
  }
}

// ─── PITCH DECK NODE ───
async function generatePitchDeckNode(state: typeof GraphState.State) {
  const { projectId, context } = state;
  await updateProjectSectionStatus(projectId, 'pitch', 'running');
  emitChatMessage(projectId, '📊 Building pitch deck — 10 slides...');

  try {
    let pitch_deck;
    if (useMockAi) {
      await simulateDelay();
      pitch_deck = {
        slides: [
          { title: "MealMap", subtitle: "AI Meal Plans for Indian College Students", bullet_points: ["Eat smart. Spend less.", "Pre-seed / ₹1.5Cr raise"] },
          { title: "The Problem", subtitle: "Students eat terribly — and it's not about money", bullet_points: ["60% skip breakfast daily", "₹800/month wasted on unplanned orders", "No India-focused planners exist"] },
          { title: "Our Solution", subtitle: "AI-powered meal planning for campuses", bullet_points: ["Budget-aware weekly plans", "Local ingredients", "15-minute hostel recipes"] },
          { title: "Market", subtitle: "₹12,000 Cr addressable market", bullet_points: ["40M+ college students", "₹3,500/month avg food spend", "Growing health consciousness"] },
          { title: "Product", subtitle: "Brief to meal plan in 30 seconds", bullet_points: ["Set budget → preferences → weekly plan", "Step-by-step recipes", "One-tap grocery list"] },
          { title: "Business Model", subtitle: "Freemium with upgrade path", bullet_points: ["Free: Basic plans", "₹99/mo premium", "B2B: Campus licensing"] },
          { title: "Traction", subtitle: "Strong early signals", bullet_points: ["500 waitlist signups", "68% weekly retention", "NPS: 72"] },
          { title: "Competition", subtitle: "No one owns this space", bullet_points: ["EatThisMuch: US-only", "HealthifyMe: Fitness-focused", "MealMap: Built for Indian students"] },
          { title: "Go-to-Market", subtitle: "Campus-first viral growth", bullet_points: ["Student ambassadors", "Instagram/WhatsApp seeding", "College fest partnerships"] },
          { title: "The Ask", subtitle: "₹1.5 Cr pre-seed", bullet_points: ["18 months runway", "2 engineers + 1 growth lead", "100 campuses Year 1"] }
        ]
      };
    } else {
      const result = await generateObject({
        model: getModel(),
        schema: PitchDeckSchema,
        prompt: `You are a VC advisor. Create a 10-slide pitch deck.

CONTEXT: ${context}

Each slide: title, subtitle, 3 bullet_points.
Slides: 1.Cover 2.Problem 3.Solution 4.Market 5.Product 6.Business Model 7.Traction 8.Competition 9.GTM 10.The Ask`
      });
      pitch_deck = result.object;
    }

    await updateProject(projectId, { pitch_deck });
    await updateProjectSectionStatus(projectId, 'pitch', 'done');
    emitChatMessage(projectId, `✅ Pitch deck ready — ${pitch_deck.slides?.length || 0} slides.`);
    return {};
  } catch (error) {
    console.error("Pitch Deck failed:", error);
    await updateProjectSectionStatus(projectId, 'pitch', 'failed');
    emitChatMessage(projectId, '❌ Pitch deck generation failed.');
    return {};
  }
}

// ─── DYNAMIC GRAPH BUILDER ───
function buildPipeline(sections: string[]) {
  const builder = new StateGraph(GraphState)
    .addNode('strategy', generateStrategyNode);

  // Only add nodes that user selected
  const nodeMap: Record<string, Function> = {
    brand: generateBrandNode,
    landing: generateLandingNode,
    marketing: generateMarketingNode,
    seo: generateSEONode,
    pitch: generatePitchDeckNode,
  };

  const activeNodes: string[] = [];
  for (const key of Object.keys(nodeMap)) {
    if (sections.includes(key)) {
      builder.addNode(key, nodeMap[key] as any);
      activeNodes.push(key);
    }
  }

  // Strategy always runs first
  builder.addEdge(START, 'strategy');

  if (activeNodes.length === 0) {
    // Only strategy requested
    builder.addEdge('strategy', END);
  } else {
    // Fan-out from strategy to selected nodes
    for (const node of activeNodes) {
      builder.addEdge('strategy', node);
      builder.addEdge(node, END);
    }
  }

  return builder.compile();
}

export async function runLaunchPipeline(
  projectId: string,
  userId: string,
  idea: string,
  competitors: string[],
  sections: string[] = ['strategy', 'brand', 'landing', 'marketing', 'seo', 'pitch']
) {
  const selectedLabels = sections.filter(s => s !== 'strategy').join(', ') || 'strategy only';
  emitChatMessage(projectId, `🚀 Pipeline started — generating: ${selectedLabels}`);

  const pipeline = buildPipeline(sections);

  try {
    await pipeline.invoke({
      projectId,
      userId,
      idea,
      competitors,
      context: "",
      sections,
    });
    emitChatMessage(projectId, '🎉 All selected sections complete! Review your launch package below.');
  } catch (error) {
    console.error("LangGraph pipeline failed:", error);
    emitChatMessage(projectId, '⚠️ Pipeline encountered errors. Check the pipeline status.');
    throw error;
  }
}
