You are an expert full-stack developer tasked with scaffolding and building a Next.js (App Router) screenshot indexing application. Follow the multi-step roadmap below.

Strict Rules:

Execute one step at a time. Stop and create a Pull Request / commit after completing each step.

Rely strictly on TypeScript, Tailwind CSS, and Bun as both the runtime and package manager.

Use Biome for all linting and formatting (Do NOT install ESLint or Prettier). Enforce strict rules (bun run check must pass cleanly).

Use tailwind-variants (tv) for component variant styling (Do NOT use class-variance-authority).

Use @t3-oss/env-nextjs with zod for type-safe environment variable handling.

Strictly use granular TypeScript Path Aliases (@components/_, @utils/_, @db/_, @lib/_, @types/_, @app/_). Do NOT use @/\*.

Strictly follow the rules in DESIGN.md in the project root for all UI, typography, layouts, and components.

Do NOT skip error handling, type definitions, or retry mechanics for job processing.

Technical Architecture Overview
Runtime & Package Manager: Bun

Framework: Next.js (App Router, running on Bun) + TypeScript

Styling & UI: Tailwind CSS + tailwind-variants

Environment Validation: @t3-oss/env-nextjs + zod

Linter & Formatter: Biome (Strict configuration)

Database & Auth: Supabase PostgreSQL + Supabase Auth (@supabase/ssr)

ORM: Drizzle ORM (drizzle-orm, drizzle-kit)

Queue / Worker: Upstash QStash (HTTP-based async job queue with exponential backoff & dead-letter queue)

Vision AI: OpenRouter (openrouter/free router / nvidia/neva-22b / meta-llama/llama-3.2-11b-vision-instruct:free) with fallback via NVIDIA API Catalog ([https://integrate.api.nvidia.com/v1](https://integrate.api.nvidia.com/v1)).

File Upload: Multipart Form Data (multipart/form-data) upload directly via Next.js API route to Supabase Storage.

Step 1: Project Initialization, Environment Setup, Biome & Path Aliases
Goal: Initialize the Next.js project with App Router, TypeScript, Tailwind, strict Biome linting/formatting, @t3-oss/env-nextjs, tailwind-variants, granular path aliases, and base UI directory structure using Bun.

Instructions:
Initialize Next.js using Bun:

Bash
bun create next-app . --ts --tailwind --no-eslint --app --src-dir=true --use-bun
Install Biome, tailwind-variants, @t3-oss/env-nextjs, and core utilities with Bun:

Bash
bun add -d --exact @biomejs/biome
bun add tailwind-variants @t3-oss/env-nextjs zod lucide-react clsx tailwind-merge dotenv-cli
Initialize and configure Biome in biome.json with strict linting, formatting, and import rules:

JSON
{
"$schema": "https://biomejs.dev/schemas/1.8.3/schema.json",
"organizeImports": {
"enabled": true
},
"linter": {
"enabled": true,
"rules": {
"recommended": true,
"complexity": {
"noExcessiveCognitiveComplexity": "error"
},
"correctness": {
"noUnusedVariables": "error",
"noUnusedImports": "error"
},
"style": {
"useConst": "error",
"useTemplate": "error"
},
"suspicious": {
"noExplicitAny": "error"
}
}
},
"formatter": {
"enabled": true,
"indentStyle": "space",
"indentWidth": 2,
"lineWidth": 100
},
"javascript": {
"formatter": {
"quoteStyle": "double",
"semicolons": "always"
}
}
}
Set up tsconfig.json with granular path aliases (NO @/\*):

JSON
{
"compilerOptions": {
"baseUrl": ".",
"paths": {
"@app/_": ["app/_"],
"@components/_": ["components/_"],
"@db/_": ["db/_"],
"@lib/_": ["lib/_"],
"@utils/_": ["utils/_"],
"@types/_": ["types/_"]
}
}
}
Create Type-Safe Environment Schema (lib/env.ts):

TypeScript
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
server: {
DATABASE_URL: z.string().url(),
SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
API_SECRET_TOKEN: z.string().min(1),
QSTASH_URL: z.string().url(),
QSTASH_TOKEN: z.string().min(1),
QSTASH_CURRENT_SIGNING_KEY: z.string().min(1),
QSTASH_NEXT_SIGNING_KEY: z.string().min(1),
OPENROUTER_API_KEY: z.string().min(1),
NVIDIA_API_KEY: z.string().min(1),
},
client: {
NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
},
runtimeEnv: {
DATABASE_URL: process.env.DATABASE_URL,
SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
API_SECRET_TOKEN: process.env.API_SECRET_TOKEN,
QSTASH_URL: process.env.QSTASH_URL,
QSTASH_TOKEN: process.env.QSTASH_TOKEN,
QSTASH_CURRENT_SIGNING_KEY: process.env.QSTASH_CURRENT_SIGNING_KEY,
QSTASH_NEXT_SIGNING_KEY: process.env.QSTASH_NEXT_SIGNING_KEY,
OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
NVIDIA_API_KEY: process.env.NVIDIA_API_KEY,
NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
},
});
Read DESIGN.md in the root directory (if present). Extract design values and configure tailwind.config.ts.

Create .env.example mirroring the fields in env.ts.

Configure package.json scripts to run via Bun:

JSON
"scripts": {
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "biome lint .",
"format": "biome format --write .",
"check": "biome check --write ."
}
Create directory scaffolding:

app/

components/ (ui, dashboard, auth)

db/ (schema, migrations, client)

lib/ (supabase, ai, queue, validation)

utils/

types/

PR Deliverable: Clean compiling app, strict Biome setup passing bun run check, @t3-oss/env-nextjs environment validation module, granular path aliases configured, DESIGN.md integration, and .env.example.

Step 2: Database Schema, Drizzle Setup & Supabase Migration
Goal: Configure Drizzle ORM, establish PostgreSQL connection to Supabase using validated environment variables, and create database models.

Instructions:
Install Drizzle dependencies:

Bash
bun add drizzle-orm postgres @supabase/supabase-js
bun add -d drizzle-kit
Create db/schema.ts (Import using @db/\* or local relative paths):

Model screenshots:

id: uuid (Primary Key, default random)

userId: uuid (References auth.users.id in Supabase)

storagePath: text (Path inside Supabase Storage bucket)

publicUrl: text

status: text (enum: 'pending', 'processing', 'completed', 'failed')

title: text (nullable)

summary: text (nullable)

tags: jsonb (array of strings, default [])

ocrText: text (nullable)

failureReason: text (nullable)

createdAt: timestamp (default now)

updatedAt: timestamp (default now)

Create db/index.ts:

TypeScript
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import \* as schema from "@db/schema";
import { env } from "@lib/env";

const client = postgres(env.DATABASE_URL, { prepare: false });
export const db = drizzle(client, { schema });
Create drizzle.config.ts:

TypeScript
import type { Config } from "drizzle-kit";
import \* as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

export default {
schema: "./db/schema.ts",
out: "./drizzle",
dialect: "postgresql",
dbCredentials: {
url: process.env.DATABASE_URL!,
},
} satisfies Config;
Add DB scripts in package.json:

JSON
"scripts": {
"db:generate": "drizzle-kit generate",
"db:push": "drizzle-kit push",
"db:studio": "drizzle-kit studio"
}
PR Deliverable: Working Drizzle schema, exportable database instance, passing Biome check (bun run check), and functional schema generation scripts.

Step 3: Supabase Authentication (@supabase/ssr) & Web UI Setup
Goal: Setup Supabase SSR client helper functions, Middleware for route protection, and build responsive Login/Signup pages using tailwind-variants and DESIGN.md guidelines.

Instructions:
Install @supabase/ssr:

Bash
bun add @supabase/ssr
Build Supabase Client Helpers referencing env from @lib/env:

lib/supabase/server.ts: Server Component / API Route client using cookies.

lib/supabase/client.ts: Browser client wrapper.

middleware.ts: Refresh sessions and guard route access (/dashboard protected; /login redirected if logged in).

Build UI Components using tailwind-variants (tv):

Example components/ui/button.tsx:

TypeScript
import { tv, type VariantProps } from "tailwind-variants";

export const buttonVariants = tv({
base: "font-medium rounded-lg transition-colors focus:outline-none focus:ring-2",
variants: {
color: {
primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-400",
danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
},
size: {
sm: "text-xs px-2.5 py-1.5",
md: "text-sm px-4 py-2",
lg: "text-base px-5 py-2.5",
},
},
defaultVariants: {
color: "primary",
size: "md",
},
});

export type ButtonVariants = VariantProps<typeof buttonVariants>;
Build Auth Pages using @components/\* imports for UI elements:

Create app/(auth)/login/page.tsx and app/(auth)/signup/page.tsx.

Create Server Actions in app/(auth)/actions.ts for login and signup using email and password.

Add client-side visual validation and loading states adhering to DESIGN.md.

PR Deliverable: Working authentication flow with protected route handling, layout redirects, clean Biome checks, and tailwind-variants component integration.

Step 4: Multi-Provider Vision AI Service Layer
Goal: Create an abstracted vision processing service that queries free-tier models via OpenRouter or NVIDIA API Catalog with built-in fallbacks.

Instructions:
Install AI SDK dependencies:

Bash
bun add @ai-sdk/openrouter ai zod
Create lib/ai/vision.ts:

Export function analyzeScreenshot(imageUrl: string):

Request a structured output from Vision models containing:

TypeScript
export interface VisionResult {
title: string;
summary: string;
tags: string[];
ocrText: string;
}
Prompt instruction: "Analyze this screenshot. Provide a clear title, a 2-3 sentence summary, categorical tags (e.g. receipt, code, design, invoice, social media), and extract all legible OCR text."

Primary Strategy: Call OpenRouter with openrouter/free router or explicit free models (meta-llama/llama-3.2-11b-vision-instruct:free). Use env.OPENROUTER_API_KEY from @lib/env.

Fallback Strategy: If OpenRouter throws a Rate Limit (429) or Server Error (5xx), automatically attempt a direct fallback to NVIDIA Inference Catalog ([https://integrate.api.nvidia.com/v1/chat/completions](https://integrate.api.nvidia.com/v1/chat/completions)) using nvidia/neva-22b or similar vision endpoints. Use env.NVIDIA_API_KEY.

Ensure structured response validation using zod.

PR Deliverable: Isolated, typed vision analysis service module with graceful multi-provider error handling, clean Biome checks (bun run check), and structured output.

Step 5: Asynchronous Background Processing System (Upstash QStash)
Goal: Handle rate-limited free inference via a background job queue with automated retries, exponential backoff, and dead-letter queue (DLQ) tracking.

Instructions:
Install Upstash QStash SDK:

Bash
bun add @upstash/qstash
Create lib/queue/qstash.ts:

Export function enqueueScreenshotProcessing(screenshotId: string):

Dispatches an HTTP POST task to QStash targeting /api/jobs/process-screenshot using env.QSTASH_TOKEN and env.QSTASH_URL.

Configure retry parameters:

retries: 5

backoff: Exponential starting at 10 seconds.

Create app/api/jobs/process-screenshot/route.ts:

Validate incoming QStash request signatures using Receiver from @upstash/qstash with env.QSTASH_CURRENT_SIGNING_KEY and env.QSTASH_NEXT_SIGNING_KEY.

Job Execution Steps:

Retrieve the screenshotId from the payload.

Update DB row status to 'processing' using @db/\*.

Fetch public URL for image.

Invoke analyzeScreenshot(publicUrl) from @lib/ai/vision.

On Success: Save title, summary, tags, ocrText, and set status = 'completed'.

On Failure: Throw an error so QStash registers a retry. If final retry fails, set status = 'failed' with failureReason.

Create app/api/jobs/dlq/route.ts to capture permanently failed tasks for inspection.

PR Deliverable: Fully decoupled asynchronous task execution flow resilient to 429 rate limits, with clean Biome verification.

Step 6: Multipart Ingestion API Endpoint (For Apple Shortcuts)
Goal: Create the primary upload endpoint that receives multipart/form-data uploads from iOS Shortcuts or web apps, stores the file, creates a DB entry, and queues the AI processing job.

Instructions:
Create app/api/v1/screenshots/upload/route.ts:

Authentication: Verify Authorization: Bearer <API_SECRET_TOKEN> header against env.API_SECRET_TOKEN or user session.

Body Processing: Accept formData() containing a file field (and optional userId).

Storage Upload:

Generate unique storage path: ${userId}/${Date.now()}-${file.name}.

Upload directly to Supabase Storage bucket (screenshots).

Extract public URL.

Database Record:

Insert record into screenshots table with status = 'pending'.

Queue Dispatch:

Invoke enqueueScreenshotProcessing(screenshot.id) from @lib/queue/qstash.

Response: Return 202 Accepted immediately:

JSON
{
"success": true,
"message": "Screenshot uploaded and queued for processing",
"id": "uuid"
}
PR Deliverable: High-throughput multipart/form-data ingest endpoint capable of handling iPhone uploads in under 2 seconds.

Step 7: Web Dashboard UI Implementation
Goal: Build the primary web interface using tailwind-variants components following DESIGN.md rules with interactive search, tag filtering, detail modals, and live status updates for queued jobs.

Instructions:
Create Layout & Header (app/dashboard/layout.tsx):

App Navbar using components from @components/\* with theme toggler, upload trigger, user profile dropdown, and logout button.

Dashboard Main Page (app/dashboard/page.tsx):

Search & Filter Bar: Full-text instant search across title, summary, ocrText, and tags.

Tag Cloud: Horizontal pill filter for quick tag filtering using tailwind-variants styled pills.

Status Filter Tabs: "All", "Completed", "Processing", "Failed".

Grid System: Card grid displaying image preview thumbnail, title, summary snippet, processing status badge (pending / processing / completed / failed), and tag pills.

Detail Modal / Drawer Component (@components/dashboard/detail-modal.tsx):

View full-resolution screenshot image.

View formatted AI summary, extracted tags, and copyable full OCR text.

Auto-refresh / Polling Effect:

Implement real-time updates or short interval polling (SWR/React Query or router.refresh()) when any item has status === 'pending' or 'processing'.

PR Deliverable: Fully functional, interactive dashboard strictly mapped to design requirements and passing strict Biome checks.

Step 8: Verification, Edge Case Testing & Final Polish
Goal: Audit the whole system, verify edge cases, test iPhone Shortcut compatibility, and ensure production readiness.

Verification Checklist:
[ ] Biome Audit: Run bun run check to ensure zero linter or formatting errors across all files.

[ ] Env Validation: Verify that missing environment variables throw immediate build/runtime errors via @t3-oss/env-nextjs.

[ ] Shortcut Test: Issue a curl request simulating an iOS Shortcut POST request with multipart/form-data image file and verify 202 Accepted response.

[ ] Queue Failure Test: Simulate AI Vision 429/500 errors to verify QStash exponential backoff retry mechanic and DLQ state updating.

[ ] Auth Protection: Ensure /dashboard and /api/v1/screenshots/\* routes fail safely when missing credentials.

[ ] Design Audit: Run a layout audit against DESIGN.md to confirm spacing, contrast, typography, and responsive grid layouts.

Proceed with Step 1. Once complete, issue a PR, verify bun run check passes, and pause for review before proceeding to Step 2.
