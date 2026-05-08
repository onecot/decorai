# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Decorai is an AI-powered interior design application that generates redesigned room images based on user uploads. Users upload a room photo, select design preferences (room type, theme, color palette), and receive an AI-generated redesign along with curated furniture product recommendations.

**Tech Stack:**
- Frontend: React 19 + TypeScript + Vite
- Backend: Supabase (PostgreSQL, Auth, Storage, RLS)
- AI Generation: External Python service (Colab/Kaggle via ngrok)
- Routing: React Router v7

## Development Commands

```bash
# Install dependencies
npm install

# Start dev server (default: http://localhost:5173)
npm run dev

# Type check and build for production
npm run build

# Preview production build
npm run preview

# Run ESLint
npm run lint
```

## Environment Configuration

Required environment variables in `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_AI_API_URL=https://your-ngrok-url.ngrok-free.dev
```

- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`: Supabase project credentials
- `VITE_AI_API_URL`: ngrok URL pointing to the Python AI service (Colab/Kaggle notebook)

## Database Schema

The Supabase schema is defined in `supabase/schema_and_policies.sql`. Run this SQL in the Supabase SQL Editor to set up:

**Core Tables:**
- `profiles` - User profiles extending Supabase Auth (id, email, display_name, role, plan_id, tokens_remaining)
- `products` - Curated furniture items (id, name_vi, room_type, theme, price_vnd, affiliate_link, ai_description, is_active)
- `designs` - User's AI-generated design history (id, user_id, project_name, original_image_url, generated_image_url, room_type, theme, color_palette)
- `design_products` - Junction table linking designs to recommended products (design_id, product_id)
- `subscription_plans` - Available subscription tiers (id, name, price_vnd, tokens_per_month, features)
- `user_subscriptions` - User subscription records (id, user_id, plan_id, status, payment_method, started_at, expires_at)
- `payment_requests` - Payment transaction records (id, user_id, plan_id, method, amount_vnd, status, reference_code)

**Storage Buckets:**
- `original-images` - User-uploaded room photos (private, scoped by user_id folder)
- `generated-images` - AI-generated redesign images (private, scoped by user_id folder)

**RLS Policies:**
- Users can only read/write their own profiles, designs, and images
- Products are readable by all authenticated users; only admins can modify
- Storage policies enforce user_id-based folder isolation

TypeScript types are defined in `src/types/database.ts`.

## Architecture

### Project Workflow (3-Step Process)

The core user flow is a multi-step wizard stored in localStorage until final submission:

1. **ProjectStep1** (`/project/upload`) - Image upload and project naming
   - User uploads room photo (converted to data URL)
   - Enters project name
   - Data saved to localStorage via `projectDraftService`

2. **ProjectStep2** (`/project/config`) - Design configuration
   - User selects: room type (living_room, bedroom, workspace)
   - Theme (japandi, korean_cozy, indochine, modern_minimalist)
   - Color palette (warm_wood, beige_cream, sage_green, monochrome, pastel)
   - Quality preferences (currently unused in generation)
   - Configuration saved to localStorage

3. **ProjectStep3** (`/project/result`) - AI generation and results
   - Fetches pending draft from localStorage
   - Checks AI server status (`checkAIStatus()`)
   - Fetches matching products from Supabase (`getActiveProductsByContext()`)
   - Calls AI service to generate redesign (`generateDesign()`)
   - Displays before/after images and product recommendations
   - User can save to Supabase (uploads images to storage, creates design record)
   - Clears localStorage draft after successful save

### Service Layer

**`src/services/`** contains all business logic:

- **`aiService.ts`** - AI generation integration
  - `checkAIStatus()` - Health check for external AI server (uses no-cors mode for ngrok)
  - `buildOptimizedPrompt()` - Constructs positive/negative prompts from user selections and products
  - `generateDesign()` - Sends base64 image + prompts to `/generate` endpoint, returns generated image as data URL
  - Timeout: 2 minutes for generation

- **`designService.ts`** - Design CRUD operations
  - `createDesign()` - Saves design to Supabase with product associations
  - `getMyDesigns()` - Fetches user's design history with signed URLs for private images
  - `deleteDesign()` - Removes design record (cascade deletes design_products)
  - `uploadDesignImageToBucket()` - Uploads data URL to Supabase storage, returns "bucket:path" reference

- **`projectDraftService.ts`** - localStorage management for in-progress projects
  - Stores: imageDataUrl, projectName, roomType, theme, colorPalette
  - `getPendingDraft()` - Retrieves complete draft or null
  - `clearPendingDraft()` - Cleans up after successful save

- **`productService.ts`** - Product queries
  - `getActiveProductsByContext()` - Fetches products matching room_type + theme (limit 4)

- **`profileService.ts`** - User profile operations
- **`paymentService.ts`** - Subscription and payment handling

### Image Storage Pattern

Images are stored as private Supabase Storage objects with user-scoped paths:
- Upload path: `{user_id}/{timestamp}-{random}.{ext}`
- Database stores: `"bucket:path"` reference (e.g., `"original-images:abc123/1234567890-xyz.jpg"`)
- Display: Generate signed URLs (1 hour expiry) via `createSignedUrl()` in `designService.ts`

### AI Service Integration

The AI generation service is a separate Python application (typically running on Colab/Kaggle) exposed via ngrok:

**Expected API:**
- `GET /` - Health check endpoint
- `POST /generate` - Generation endpoint
  - Request: `{ image: string (base64), prompt: string, negative_prompt: string }`
  - Response: `{ image: string (base64) }`
  - Timeout: 120 seconds

The frontend uses `mode: 'no-cors'` for health checks to avoid CORS preflight issues with ngrok.

## Key Patterns

**Authentication:**
- Supabase Auth handles login/signup
- `supabase.auth.getUser()` retrieves current user
- Protected routes should check auth state

**Theme System:**
- Global theme stored in localStorage as `'theme'` key ('dark' or light/default)
- Applied via `data-theme="dark"` attribute on `<html>` element
- Restored on app mount in `App.tsx`

**Type Safety:**
- All database types defined in `src/types/database.ts`
- Use union types for enums: `RoomType`, `ThemeType`, `ColorPalette`, `RoleType`, `PlanId`, etc.

**Error Handling:**
- Services throw errors; components catch and display
- AI service errors should check: server offline, timeout, invalid response

## Common Tasks

**Add a new theme:**
1. Add to `ThemeType` union in `src/types/database.ts`
2. Add theme image to `src/assets/themes/`
3. Update `THEME_PROMPTS` in `src/services/aiService.ts`
4. Add to themes array in `ProjectStep2.tsx`

**Add a new room type:**
1. Add to `RoomType` union in `src/types/database.ts`
2. Update `ROOM_PROMPTS` in `src/services/aiService.ts`
3. Add option in `ProjectStep2.tsx` room type selector

**Modify AI prompt structure:**
- Edit `buildOptimizedPrompt()` in `src/services/aiService.ts`
- Current structure: `[Quality] + [Products] + [Room] + [Theme] + [Color]`
- Negative prompt is constant across all generations

**Test AI integration locally:**
1. Ensure Python AI service is running and ngrok URL is updated in `.env`
2. Upload an image in Step 1
3. Configure design in Step 2
4. Check browser console in Step 3 for AI service errors
5. Common issues: ngrok URL expired, CORS errors (use no-cors mode), timeout (increase in aiService.ts)

**Query products:**
- Products are filtered by `room_type` + `theme` + `is_active=true`
- Limit to 4 products per design (configurable in `getActiveProductsByContext()`)
- Product `ai_description` field is used in prompt generation

## Notes

- The app uses localStorage heavily for draft state - clearing browser data will lose in-progress projects
- Signed URLs for private images expire after 1 hour - refresh if images fail to load
- The AI service URL (ngrok) expires periodically and must be updated in `.env`
- RLS policies are strict - users cannot access other users' designs or images
- The subscription/payment system is implemented but may need Stripe integration for production
