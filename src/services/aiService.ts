import type { RoomType, ThemeType, ColorPalette, Product } from '../types/database'

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const AI_BASE_URL = import.meta.env.VITE_AI_API_URL as string | undefined

function getBaseUrl(): string {
  if (!AI_BASE_URL) throw new Error('VITE_AI_API_URL is not set in .env')
  return AI_BASE_URL.replace(/\/+$/, '') // strip trailing slash
}

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
export async function checkAIStatus(): Promise<boolean> {
  try {
    // Use no-cors to avoid CORS preflight issues with ngrok.
    // Opaque response (status 0) is expected — if fetch completes
    // without throwing, the server is reachable.
    await fetch(getBaseUrl(), {
      mode: 'no-cors',
      headers: { 'ngrok-skip-browser-warning': 'true' },
      signal: AbortSignal.timeout(4000),
    })
    return true
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Prompt builder  (ported from Python data_handler.build_optimized_prompt)
// ---------------------------------------------------------------------------
const ROOM_PROMPTS: Record<RoomType, string> = {
  living_room: 'modern living room',
  bedroom: 'cozy bedroom',
  workspace: 'home office workspace',
}

const THEME_PROMPTS: Record<ThemeType, string> = {
  japandi: 'Japandi style, minimalist, natural textures',
  korean_cozy: 'Korean cozy aesthetic, soft lighting, dreamy',
  bohemian: 'Bohemian style, eclectic, plants, macrame, vibrant textures',
  modern_minimalist: 'ultra modern minimalist, sleek, clean lines',
  industrial: 'Industrial style, exposed brick, metal accents, leather',
}

const COLOR_PROMPTS: Record<ColorPalette, string> = {
  warm_wood: 'warm wood tones',
  beige_cream: 'beige and cream palette',
  sage_green: 'sage green accents',
  monochrome: 'monochrome contrast',
  pastel: 'soft pastel colors',
}

const QUALITY_TAGS = 'architectural digest photo, highly detailed interior design, cinematic warm lighting, soft shadows, ray tracing, 8k resolution'
const NEGATIVE_PROMPT =
  'ugly, deformed, poorly lit, bad architecture, blurry, noisy, messy, cluttered, weird perspective, watermark, text'

/**
 * Build optimised positive + negative prompts.
 * Uses a structured "sandwich" format to leverage SDXL's 227-token capacity:
 * [Quality] + [Products (Weighted)] + [Room] + [Theme] + [Color]
 */
export function buildOptimizedPrompt(
  roomType: RoomType,
  theme: ThemeType,
  colorPalette: ColorPalette,
  products: Product[],
): { prompt: string; negativePrompt: string } {
  // Safety fallback: limit to 3 items to prevent SDXL concept bleed.
  // (Note: UI fetch limit in ProjectStep3 should already restrict this to 3)
  const productTags = products
    .slice(0, 3)
    .map((p) => p.description)
    .filter(Boolean)
    .join(', ')

  // Apply SDXL prompt weighting syntax (1.4x emphasis)
  const productsFragment = productTags ? `(featuring ${productTags}:1.4)` : ''

  const room = ROOM_PROMPTS[roomType] ?? 'interior design'
  const themeTag = THEME_PROMPTS[theme] ?? ''
  const colorTag = COLOR_PROMPTS[colorPalette] ?? ''

  // Push products to the absolute front so SDXL prioritizes them
  const prompt = [
    productsFragment,
    QUALITY_TAGS,
    `inside ${room}`,
    themeTag,
    colorTag
  ].filter(Boolean).join(', ')

  return { prompt, negativePrompt: NEGATIVE_PROMPT }
}

// ---------------------------------------------------------------------------
// Generate design  (calls Colab / Kaggle via ngrok)
// ---------------------------------------------------------------------------
export interface GenerateDesignInput {
  imageDataUrl: string // data-url from file reader
  roomType: RoomType
  theme: ThemeType
  colorPalette: ColorPalette
  products: Product[]
}

export interface GenerateDesignResult {
  generatedImageDataUrl: string // data-url ready for <img>
  prompt: string
  negativePrompt: string
}

export async function generateDesign(
  input: GenerateDesignInput,
): Promise<GenerateDesignResult> {
  const { prompt, negativePrompt } = buildOptimizedPrompt(
    input.roomType,
    input.theme,
    input.colorPalette,
    input.products,
  )

  // Convert data-url → raw base64
  const base64 = input.imageDataUrl.includes(',')
    ? input.imageDataUrl.split(',')[1]
    : input.imageDataUrl

  const response = await fetch(`${getBaseUrl()}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify({
      image: base64,
      prompt,
      negative_prompt: negativePrompt,
    }),
    signal: AbortSignal.timeout(45_000), // 45 seconds timeout
  })

  if (!response.ok) {
    throw new Error(`AI server error: HTTP ${response.status}`)
  }

  const data = await response.json()

  return {
    generatedImageDataUrl: `data:image/png;base64,${data.image}`,
    prompt,
    negativePrompt,
  }
}
