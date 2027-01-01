# DecorAI

Web app for redesigning a room from a single photo and browsing matching furniture.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Python](https://img.shields.io/badge/Python-Image_Service-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)

> **Status:** Demo only ([YouTube walkthrough](https://youtu.be/O_RE2fyDZkY)). The Python image-generation service is not included in this repository, so local generation requires your own `VITE_AI_API_URL` endpoint.

[Demo & Screenshots](#demo--screenshots) · [Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Project Structure](#project-structure) · [Course & Team](#course--team)

## Demo & Screenshots

- **Video:** [Watch on YouTube](https://youtu.be/O_RE2fyDZkY)

| Home Page | Design Configuration | Redesign Result |
| :---: | :---: | :---: |
| <img src="screenshots/ss-homepage.jpg" width="250" alt="Home Page"> | <img src="screenshots/ss-step2.jpg" width="250" alt="Design Configuration"> | <img src="screenshots/ss-step3-finish.jpg" width="250" alt="Redesign Result"> |
| **Saved Gallery** | **Subscription Plans** | **Settings & Dark Mode** |
| <img src="screenshots/ss-profile_page.jpg" width="250" alt="Saved Gallery"> | <img src="screenshots/ss-subscription_plan.jpg" width="250" alt="Subscription Plans"> | <img src="screenshots/ss-profile_darktheme_english_language.jpg" width="250" alt="Settings and Dark Mode"> |

## Features

- Upload a room photo, pick room type, style, color palette, and quality level, then generate a redesign.
- Browse suggested furniture items with prices and external product links.
- Save, search, filter, sort, rename, share, download, and delete designs in a personal gallery.
- Track design token balance, view subscription plans, and manage users/products/payments in an admin dashboard.
- Switch between English/Vietnamese and light/dark themes.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router |
| Backend | Supabase (Auth, PostgreSQL, Storage) |
| Image service | External Python HTTP API |
| Tooling | ESLint, Vitest, GitHub Actions |

## Getting Started

Requires Node.js >= 22 and a [Supabase](https://supabase.com) project.

1. Run [`supabase/schema_and_policies.sql`](supabase/schema_and_policies.sql) in the Supabase SQL editor.
2. Install dependencies and start the dev server:

```bash
git clone https://github.com/onecot/decorai.git
cd decorai
npm install
cp .env.example .env   # fill in the values below
npm run dev            # http://localhost:5173
```

### Environment Variables

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Supabase project URL and public key |
| `VITE_AI_API_URL` | Image-generation service URL |
| `VITE_VIETQR_BANK`, `VITE_VIETQR_ACCOUNT`, `VITE_VIETQR_NAME` | Bank details for payment QR codes |

### Verification

```bash
npm run lint
npm test
npm run build
```

### Known Limitations

- The image-generation service is not included, so designs cannot be generated without supplying one.
- [`supabase/schema_and_policies.sql`](supabase/schema_and_policies.sql) omits the payment and subscription tables.
- Design tokens are tracked on the client rather than enforced on the server.

## Project Structure

- `src/` — React + TypeScript pages, components, services, i18n, and Vitest tests
- `supabase/` — PostgreSQL schema and Row Level Security policies
- `public/` — Static and PWA assets
- `screenshots/` — App preview images

## Course & Team

- **Course:** CSBU106 — Innovation Project (BCU × UIT · Term 2)
- **Lecturer:** Dr. Cao Thi Nhan
- **Teaching Assistant:** MSc. Huynh Thien Y
- **Team:**
  - Le Minh Tan — [@onecot](https://github.com/onecot)
  - Nguyen Gia Bao — [@n9blue22](https://github.com/n9blue22)
  - Tran Le Kim Lan — [@tranlekimlan](https://github.com/tranlekimlan)
  - Pham Huu Minh Sang — [@UnlivingDeath](https://github.com/UnlivingDeath)
