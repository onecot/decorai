# Decorai

Decorai is a React + Vite app using Supabase for auth, database, and storage.

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment

Set these values in `.env`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 3. Create schema and policies in Supabase

Run SQL from `supabase/schema_and_policies.sql` in Supabase SQL Editor.

This script creates:

- `profiles`
- `products`
- `designs`
- `design_products`
- RLS policies for all tables
- Storage buckets: `original-images`, `generated-images`
- Storage policies to scope access by `auth.uid()` folder

## 4. Run the app

```bash
npm run dev
```

## Scripts

- `npm run dev` - Start dev server
- `npm run build` - Type check and build
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build