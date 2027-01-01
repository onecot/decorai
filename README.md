# DecorAI

AI-powered interior design app for visualizing room makeovers from a single photo.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white)
![Python](https://img.shields.io/badge/Python-AI-3776AB?logo=python&logoColor=white)

## Overview

> DecorAI turns a room photo into a visual design concept, helping users explore interior ideas before renovating, redecorating, or buying furniture.

| For | Experience | Outcome |
| --- | --- | --- |
| Homeowners, renters, students, and design enthusiasts | Upload a room photo, choose design preferences, and generate an AI-styled redesign | A clearer preview of how a room could look, paired with matching furniture recommendations |

## Features

| Create | Manage | Personalize |
| --- | --- | --- |
| Upload a room photo and create a design project | Save generated designs to a personal gallery | Switch between English and Vietnamese |
| Generate AI-powered room redesigns | Search, sort, filter, rename, preview, share, download, and delete saved designs | Toggle between light and dark themes |
| Choose room type, interior theme, color palette, and quality level | Track remaining design tokens | View and select subscription plans |
| View curated furniture recommendations with prices and product links | Manage users, products, payments, and subscriptions through an admin dashboard | Access contact and about pages |

## Tech Stack

| Layer | Technologies | Purpose |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, React Router | Interactive single-page app experience |
| Backend | Supabase Auth, PostgreSQL, Supabase Storage | Accounts, saved projects, product data, and image storage |
| AI | Python-based image generation service | Room redesign generation |
| DevOps | Vite build tooling, ESLint, Vitest, PWA assets | Build, quality checks, testing, and app metadata |

## Screenshots

| Home Page | Design Configuration | Redesign Result |
| :---: | :---: | :---: |
| <img src="screenshots/ss-homepage.jpg" width="250" alt="Home Page"> | <img src="screenshots/ss-step2.jpg" width="250" alt="Design Configuration"> | <img src="screenshots/ss-step3-finish.jpg" width="250" alt="Redesign Result"> |
| **Saved Gallery** | **Subscription Plans** | **Settings & Dark Mode** |
| <img src="screenshots/ss-profile_page.jpg" width="250" alt="Saved Gallery"> | <img src="screenshots/ss-subscription_plan.jpg" width="250" alt="Subscription Plans"> | <img src="screenshots/ss-profile_darktheme_english_language.jpg" width="250" alt="Settings and Dark Mode"> |

## Demo

[Watch the demo video on YouTube](https://youtu.be/O_RE2fyDZkY)

## Getting Started

Requires Node.js 22 or later and a [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/onecot/decorai.git
cd decorai
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:5173
```

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Supabase project URL and public key |
| `VITE_AI_API_URL` | Address of the image generation service |
| `VITE_VIETQR_BANK`, `VITE_VIETQR_ACCOUNT`, `VITE_VIETQR_NAME` | Bank account shown on the payment QR code |

Run the checks with `npm run lint`, `npm test` and `npm run build`.

### Known limitations

- The image generation service is not in this repository, so designs cannot be generated without your own service.
- [`supabase/schema_and_policies.sql`](supabase/schema_and_policies.sql) does not include the payment and subscription tables.
- Design tokens are counted in the browser. A real product should count them on the server.

## Team

DecorAI was developed by a student team for the CSBU106 course.

| Name | Role |
| --- | --- |
| Le Minh Tan | Team Member |
| Nguyen Gia Bao | Team Member |
| Tran Le Kim Lan | Team Member |
| Pham Huu Minh Sang | Team Member |

## Course Info

| Item | Details |
| --- | --- |
| Course | CSBU106 - Innovation Project |
| Term | 2nd Term |
| Instructors | Dr. Cao Thi Nhan, MSc. Huynh Thien Y |
