# Forge Backend - Phase 1

A production-ready backend API for startup generation using AI. Built with Bun, Hono, Supabase, and Gemini AI.

## Overview

Forge Backend is a modular backend service that generates complete startup branding, strategy, and assets from a simple idea. It uses Gemini 2.5 Flash for structured content generation and Pollinations AI for logo creation.

## Tech Stack

- **Runtime**: Bun
- **Framework**: Hono
- **Language**: TypeScript
- **Authentication**: Supabase Auth (JWT)
- **Database**: Supabase PostgreSQL
- **Storage**: Supabase Storage (S3 Bucket)
- **AI Text**: Gemini 2.5 Flash
- **Image Generation**: Pollinations AI
- **Validation**: Zod
- **Streaming**: Server-Sent Events (SSE)
- **Rate Limiting**: In-memory (configurable for Redis)

## Features

- User authentication with Supabase
- Project CRUD operations
- AI-powered startup content generation
- Automatic logo generation
- Real-time progress streaming via SSE
- Rate limiting (10 requests/minute per user)
- Input validation with Zod
- Row-level security (RLS) on database

## Setup Instructions

### Prerequisites

- Bun runtime installed
- Supabase project created
- Gemini API key

### Installation

1. Clone the repository and navigate to the project:
```bash
cd loona
```

2. Install dependencies:
```bash
bun install
```

3. Create environment variables:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SECRET_KEY=your_supabase_secret_key
SUPABASE_JWKS_URL=your_supabase_jwks_url
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
```

### Database Setup

1. Create a Supabase project and get your credentials
2. Create a storage bucket named `logos` in Supabase Storage
3. Run the SQL schema in Supabase SQL Editor:
```bash
cat src/db/schema.sql
```
Copy and execute the contents in your Supabase SQL Editor.

### Running the Server

Development mode:
```bash
bun run src/index.ts
```

Production mode:
```bash
bun run src/index.ts
```

The server will start on port 3000 (or the port specified in `.env`).

## API Documentation

### Authentication

#### POST /auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": { "id": "uuid", "email": "user@example.com" },
  "session": { "access_token": "jwt_token" }
}
```

#### POST /auth/login
Authenticate a user and get a session token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": { "id": "uuid", "email": "user@example.com" },
  "session": { "access_token": "jwt_token" }
}
```

#### GET /auth/me
Get the authenticated user's information.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "user": { "id": "uuid", "email": "user@example.com" }
}
```

### Projects

All project routes require authentication via `Authorization: Bearer <jwt_token>` header.

#### POST /projects
Create a new project.

**Request Body:**
```json
{
  "idea": "AI internship platform",
  "competitors": ["LinkedIn", "Internshala"]
}
```

**Response:**
```json
{
  "project": {
    "id": "uuid",
    "user_id": "uuid",
    "idea": "AI internship platform",
    "competitors": ["LinkedIn", "Internshala"],
    "status": "pending",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### GET /projects
Get all projects for the authenticated user.

**Response:**
```json
{
  "projects": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "idea": "AI internship platform",
      "competitors": ["LinkedIn", "Internshala"],
      "status": "completed",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### GET /projects/:id
Get a specific project by ID.

**Response:**
```json
{
  "project": {
    "id": "uuid",
    "user_id": "uuid",
    "idea": "AI internship platform",
    "competitors": ["LinkedIn", "Internshala"],
    "brand": { "name": "InternAI", "tagline": "Your AI Career Starts Here" },
    "strategy": { "pricing": "Freemium", "features": ["AI Matching", "Resume Builder"] },
    "landing": { "hero": "Launch Your AI Career", "cta": "Get Started" },
    "logo_url": "https://storage_url/logo.png",
    "status": "completed",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### DELETE /projects/:id
Delete a project by ID.

**Response:**
```json
{
  "message": "Project deleted successfully"
}
```

### Generate

#### POST /generate
Generate complete startup content including brand, strategy, and logo.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "idea": "AI internship platform",
  "competitors": ["LinkedIn", "Internshala"]
}
```

**Response:**
```json
{
  "project": {
    "id": "uuid",
    "user_id": "uuid",
    "idea": "AI internship platform",
    "competitors": ["LinkedIn", "Internshala"],
    "brand": {
      "name": "InternAI",
      "tagline": "Your AI Career Starts Here",
      "audience": "Students and professionals seeking AI careers",
      "colors": ["#3B82F6", "#10B981", "#F59E0B"],
      "tone": "Professional yet approachable"
    },
    "strategy": {
      "pricing": "Freemium model with premium features",
      "features": ["AI-powered job matching", "Resume optimization", "Interview prep"],
      "unique_value": "First AI-native internship platform"
    },
    "landing": {
      "hero": "Launch Your AI Career Today",
      "subhero": "Connect with top AI companies through intelligent matching",
      "cta": "Start Free Trial"
    },
    "logo_url": "https://storage_url/logo.png",
    "status": "completed",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Rate Limiting:** 10 requests per minute per user.

### Streaming

#### GET /stream/:projectId
Stream real-time progress updates for a project generation.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:** Server-Sent Events (SSE) stream

**Events:**
- `validation` - Request validated
- `generating_brand` - Generating brand content
- `generating_strategy` - Generating strategy
- `generating_logo` - Generating logo
- `saving` - Saving to database
- `completed` - Generation completed
- `error` - Error occurred

**Example Event:**
```
event: generating_brand
data: {"message": "Generating brand content..."}
```

## Project Structure

```
src/
├── index.ts              # Main entry point
├── routes/
│   ├── auth.ts           # Authentication routes
│   ├── projects.ts       # Project CRUD routes
│   ├── generate.ts       # Generation route
│   └── stream.ts         # SSE streaming route
├── middleware/
│   ├── auth.ts           # JWT authentication
│   ├── rateLimit.ts      # Rate limiting
│   └── validate.ts       # Zod validation
├── services/
│   ├── gemini.ts         # Gemini AI service
│   ├── pollinations.ts   # Pollinations AI service
│   ├── storage.ts        # Supabase Storage service
│   └── supabase.ts       # Supabase database service
├── db/
│   └── schema.sql        # Database schema
├── types/
│   └── index.ts          # TypeScript types
└── utils/                # Utility functions
```

## Database Schema

### Projects Table

| Column      | Type      | Description                     |
| ----------- | --------- | ------------------------------- |
| id          | UUID      | Primary key                    |
| user_id     | UUID      | Foreign key to auth.users      |
| idea        | TEXT      | Startup idea                    |
| competitors | JSONB     | Array of competitor names       |
| brand       | JSONB     | Brand information              |
| strategy    | JSONB     | Strategy information           |
| landing     | JSONB     | Landing page content          |
| logo_url    | TEXT      | URL to generated logo          |
| status      | TEXT      | pending/running/completed/failed |
| created_at  | TIMESTAMP | Creation timestamp             |
| updated_at  | TIMESTAMP | Last update timestamp          |

## Environment Variables

| Variable                | Description                      |
| ----------------------- | -------------------------------- |
| SUPABASE_URL           | Supabase project URL             |
| SUPABASE_PUBLISHABLE_KEY | Supabase publishable key        |
| SUPABASE_SECRET_KEY    | Supabase secret service key      |
| SUPABASE_JWKS_URL      | Supabase JWKS endpoint          |
| GEMINI_API_KEY         | Google Gemini API key           |
| PORT                   | Server port (default: 3000)      |

## Rate Limiting

- **Limit**: 10 generation requests per minute per user
- **Headers**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- **Response**: HTTP 429 when exceeded

## Security

- JWT-based authentication via Supabase Auth
- Row-level security (RLS) on database
- Input validation with Zod schemas
- Rate limiting to prevent abuse
- CORS enabled for cross-origin requests

## Phase 2 Preparation

This backend is designed to be modular and ready for Phase 2 enhancements:

- No orchestrator folder created (as specified)
- Clean service layer for easy AI agent integration
- Structured API contracts that won't change
- Separation of concerns for multi-agent architecture

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "message": "Detailed error description"
}
```

HTTP Status Codes:
- 200 - Success
- 201 - Created
- 400 - Bad Request (validation error)
- 401 - Unauthorized
- 404 - Not Found
- 429 - Rate Limit Exceeded
- 500 - Internal Server Error

## License

MIT

## Support

For issues and questions, please refer to the project repository.

