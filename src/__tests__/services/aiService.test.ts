import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../../types/database'

const product = (description: string | null) => ({ description }) as Product

const input = {
  imageDataUrl: 'data:image/png;base64,abc123',
  roomType: 'bedroom',
  theme: 'japandi',
  colorPalette: 'warm_wood',
  products: [],
} as const

describe('aiService', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('VITE_AI_API_URL', 'https://ai.example.com/')
    vi.stubGlobal('fetch', fetchMock.mockReset())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('builds a prompt with at most three described products', async () => {
    const { buildOptimizedPrompt } = await import('../../services/aiService')
    const products = [product('oak bed'), product(null), product(' linen rug '), product('fourth item')]
    const { prompt } = buildOptimizedPrompt('bedroom', 'japandi', 'warm_wood', products)

    expect(prompt).toContain('featuring oak bed, linen rug, inside cozy bedroom')
    expect(prompt).toContain('Japandi style')
    expect(prompt).toContain('warm wood tones')
    expect(prompt).not.toContain('fourth item')
  })

  it('leaves out the product part when there are no products', async () => {
    const { buildOptimizedPrompt } = await import('../../services/aiService')
    expect(buildOptimizedPrompt('bedroom', 'japandi', 'warm_wood', []).prompt).not.toContain('featuring')
  })

  it('sends raw base64 and returns a data URL', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ image: 'result' }) })
    const { generateDesign } = await import('../../services/aiService')
    const result = await generateDesign({ ...input, products: [] })

    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('https://ai.example.com/generate')
    expect(JSON.parse(options.body).image).toBe('abc123')
    expect(result.generatedImageDataUrl).toBe('data:image/png;base64,result')
  })

  it('reports a failed generation', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 })
    const { generateDesign } = await import('../../services/aiService')
    await expect(generateDesign({ ...input, products: [] })).rejects.toThrow('HTTP 503')
  })

  it('reports whether the AI server can be reached', async () => {
    const { checkAIStatus } = await import('../../services/aiService')
    fetchMock.mockResolvedValueOnce({})
    expect(await checkAIStatus()).toBe(true)
    fetchMock.mockRejectedValueOnce(new Error('offline'))
    expect(await checkAIStatus()).toBe(false)
  })
})
