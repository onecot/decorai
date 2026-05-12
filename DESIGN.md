# DecorAI Linen Studio UI Guideline

DecorAI should feel like a calm AI interior design studio: tactile, warm, crafted, trustworthy, and modern. The visual language borrows from woven textiles, stitched studio labels, paper/fabric surfaces, and editorial home decor layouts, but the product must remain clearly focused on AI-powered room redesign rather than becoming a fabric ecommerce brand.

## Core Design Philosophy

The interface should make AI generation feel personal, curated, and design-led. Users are uploading intimate photos of their rooms, choosing a mood, waiting for a redesign, and saving the result. The UI should therefore feel like placing a photo onto a designer's material board: soft, calm, precise, and quietly premium.

Blend these influences:

- AI interior design
- Japandi and warm minimalist interiors
- Handmade textile details
- Editorial home decor styling
- Practical product UI for repeated use

Avoid generic AI SaaS cues such as neon gradients, glass panels, cold blue-black dashboards, or overactive decorative motion.

## Color System

Use warm neutral surfaces with restrained earth-tone accents.

```css
:root {
  --bg-body: #f4f1ea;
  --surface: #fbfaf6;
  --surface-soft: #eee7dc;
  --surface-strong: #fffaf0;
  --text-dark: #3d3a36;
  --text-gray: #6e6b66;

  --primary: #5f7186;
  --primary-hover: #4c5c6d;
  --accent: #b87e6b;
  --sage: #8fa08e;
  --thread: rgba(61, 58, 54, 0.22);

  --border-radius: 10px;
  --input-radius: 8px;
}

[data-theme="dark"] {
  --bg-body: #1f211f;
  --surface: #2a2b28;
  --surface-soft: #33352f;
  --surface-strong: #373832;
  --primary: #9aaabd;
  --primary-hover: #b2c0d0;
  --accent: #d2a27f;
  --sage: #9caf9a;
  --text-dark: #f0ece4;
  --text-gray: #b8b1a6;
  --thread: rgba(240, 236, 228, 0.18);
}
```

Dark mode is "evening studio mode": warm, dim, and interior-focused. It should not feel like a cold technical dashboard.

## Texture And Surfaces

Apply a subtle linen texture globally with layered noise and weave lines.

```css
body {
  background-color: var(--bg-body);
  background-image:
    url("data:image/svg+xml,...subtle-fractal-noise..."),
    repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(61, 58, 54, 0.025) 2px, rgba(61, 58, 54, 0.025) 4px),
    repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(61, 58, 54, 0.018) 2px, rgba(61, 58, 54, 0.018) 4px);
}
```

Use stitched panels on major surfaces only:

- Welcome hero container
- Upload workspace
- Config workspace
- Result before/after panel
- Profile design-history cards
- Upgrade plan cards
- Product recommendation cards

```css
.stitched-panel {
  position: relative;
  background: var(--surface);
  border: 1px solid rgba(61, 58, 54, 0.12);
  border-radius: var(--border-radius);
  box-shadow: 0 18px 42px rgba(61, 58, 54, 0.08);
}

.stitched-panel::after {
  content: '';
  position: absolute;
  inset: 7px;
  border: 1px dashed var(--thread);
  border-radius: 5px;
  pointer-events: none;
}
```

Keep stitching subtle. Do not add heavy dashed borders to every small input or label.

## Typography

Use the existing DecorAI font system:

- Headings and brand moments: `Lora`, serif
- UI, labels, controls, body: `Inter`, sans-serif

Recommended scale:

- Welcome hero: `4rem` desktop, `2.4rem` mobile
- Page title: `2.5rem`
- Workspace title: `1.4rem`
- Card title: `1.15rem`
- Labels: `0.75rem`, uppercase, `letter-spacing: 0.08em`

DecorAI should feel editorial in large headings and practical in app workflows.

## Component Direction

### Logo Patch

The DecorAI wordmark should feel like a small sewn studio label.

```css
.logo-section {
  position: relative;
  font-family: 'Lora', serif;
  font-weight: 600;
}

.logo-section::before {
  content: '';
  position: absolute;
  inset: -5px -10px;
  background: rgba(255, 255, 255, 0.55);
  border: 1px dashed var(--thread);
  border-radius: 4px;
  transform: rotate(-1deg);
  z-index: -1;
}
```

### Buttons

Buttons should feel like sewn fabric patches while remaining clearly clickable.

```css
.btn-primary {
  position: relative;
  background: var(--primary);
  color: #fbfaf6;
  border: 1px solid rgba(61, 58, 54, 0.14);
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(95, 113, 134, 0.18);
  transition:
    transform 180ms cubic-bezier(0.4, 0, 0.2, 1),
    filter 180ms cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 180ms cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-primary::after {
  content: '';
  position: absolute;
  inset: 5px;
  border: 1px dashed rgba(255, 255, 255, 0.35);
  border-radius: 5px;
  pointer-events: none;
}

.btn-primary:hover {
  transform: translateY(-2px) scale(1.01);
  filter: brightness(1.06);
}

.btn-primary:active {
  transform: translateY(0) scale(0.98);
}
```

### Navigation

Use stitched underline hover states for navigation links.

```css
nav a::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -5px;
  width: 0;
  height: 2px;
  background-image: repeating-linear-gradient(90deg, var(--accent), var(--accent) 4px, transparent 4px, transparent 7px);
  transition: width 180ms cubic-bezier(0.4, 0, 0.2, 1);
}

nav a:hover::after {
  width: 100%;
}
```

### Upload Workspace

The upload screen should feel like placing a room photo onto a design board:

- Stitched workspace card
- Large preview as a soft fabric photo mat
- Refined dashed upload zone
- Project name styled like a studio label
- Primary action as a fabric patch

### Config Workspace

The style carousel should feel like choosing room material samples:

- Theme cards become style swatches
- Selected cards receive both a primary border and inner dashed stitch
- Color palette choices should read as material palette swatches wherever the markup supports it

### Result Workspace

The result page should feel like a design reveal board:

- Left panel: AI status, curated products, copy list, recreate action
- Right panel: large generated room image in a layered frame
- Loading state should say "studio rendering", not generic technical loading
- Prefer quiet woven progress bars and skeleton states over loud spinners

### Product Recommendations

Furniture recommendations should look like curated decor tags, not generic ecommerce cards:

- Small uppercase category label
- Product name with clear link
- VND price
- Soft stitched container
- Warm hover state

## Motion

Use motion sparingly:

- Card hover: `translateY(-2px)`
- Button hover: slight lift and brightness
- Modal entry: soft scale and fade
- Loading states: subtle woven shimmer

Avoid bouncy motion, page-load choreography, and decorative animations that distract from the design workflow.

## Responsive Design

Mobile behavior:

- Welcome hero stacks into a single column
- Navigation compresses cleanly
- Workspace cards reduce padding
- Upload panels stack vertically
- Result page shows image first, then recommendations
- Theme carousel remains horizontally scrollable
- Buttons become full width where appropriate

## DecorAI Implementation Scope

Apply this visual system across:

- `/` Welcome landing page
- `/project/upload`
- `/project/config`
- `/project/result`
- `/profile`
- `/upgrade`
- `/about`
- `/contact`

Preserve all current product behavior:

- Supabase auth
- Theme toggle via `data-theme="dark"`
- Three-step localStorage project draft flow
- AI generation states
- Product recommendation links
- Token display and payment flow

