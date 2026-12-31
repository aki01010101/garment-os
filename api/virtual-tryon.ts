import type { IncomingMessage, ServerResponse } from 'http';
import {
  generateWithBytez,
  generateWithNvidia,
  generateWithOpenRouter,
} from './image-providers.js';

export interface VirtualTryOnRequest {
  faceImage?: string;
  bodyImage: string;
  garmentImage: string;
  garmentName: string;
  category?: string;
  gender?: string;
  size?: string;
  fitPreference?: string;
  height?: string;
}

export interface VirtualTryOnResponse {
  imageUrl: string;
  provider: string;
  model: string;
}

function buildTryOnPrompt(req: VirtualTryOnRequest): string {
  const personDesc = req.gender ? `${req.gender} shopper` : 'person';
  const fitDesc = req.fitPreference ? `${req.fitPreference.toLowerCase()} fit` : 'natural tailored fit';
  const sizeDesc = req.size ? `size ${req.size}` : '';
  return [
    `Photorealistic full-body fashion virtual try-on photograph of the exact same ${personDesc} from the reference photo,`,
    `preserving their exact face, skin tone, hair, body proportions, and pose,`,
    `now wearing the exact garment "${req.garmentName}" (${req.category || 'apparel'}, ${sizeDesc}, ${fitDesc}) from the garment reference.`,
    `Keep the garment's exact color, pattern, fabric texture, collar, and sleeves realistic with natural folds and studio boutique lighting.`,
  ]
    .filter(Boolean)
    .join(' ');
}

async function tryPollinations(
  req: VirtualTryOnRequest,
  apiKey: string
): Promise<VirtualTryOnResponse> {
  const prompt = buildTryOnPrompt(req);
  const attempts: { model: string; body: Record<string, any> }[] = [
    {
      model: 'kontext',
      body: {
        model: 'kontext',
        prompt,
        image: req.bodyImage,
        size: '1024x1360',
        response_format: 'b64_json',
      },
    },
    {
      model: 'gptimage',
      body: {
        model: 'gptimage',
        prompt,
        image: req.bodyImage,
        size: '1024x1024',
        response_format: 'b64_json',
      },
    },
    {
      model: 'flux',
      body: {
        model: 'flux',
        prompt,
        size: '1024x1360',
        response_format: 'b64_json',
      },
    },
  ];

  let lastError = 'Pollinations request failed';

  for (const attempt of attempts) {
    try {
      const response = await fetch('https://gen.pollinations.ai/v1/images/generations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(attempt.body),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        lastError = `Pollinations (${attempt.model}) HTTP ${response.status}: ${errText.slice(0, 200)}`;
        continue;
      }

      const data: any = await response.json();
      const first = data?.data?.[0];
      if (first?.b64_json) {
        return {
          imageUrl: `data:image/png;base64,${first.b64_json}`,
          provider: 'pollinations',
          model: attempt.model,
        };
      }
      if (first?.url) {
        return {
          imageUrl: first.url,
          provider: 'pollinations',
          model: attempt.model,
        };
      }
      lastError = `Pollinations (${attempt.model}) returned empty image payload`;
    } catch (err: any) {
      lastError = `Pollinations (${attempt.model}) error: ${err?.message || 'Network error'}`;
    }
  }

  throw new Error(lastError);
}

async function tryGemini(req: VirtualTryOnRequest, apiKey: string): Promise<VirtualTryOnResponse> {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });

  const parseDataUrl = (url: string): { mimeType: string; data: string } | null => {
    const m = url.match(/^data:([^;]+);base64,(.+)$/);
    if (!m) return null;
    return { mimeType: m[1], data: m[2] };
  };

  const parts: any[] = [{ text: buildTryOnPrompt(req) }];
  const bodyPart = parseDataUrl(req.bodyImage);
  if (bodyPart) parts.push({ inlineData: bodyPart });
  const facePart = req.faceImage ? parseDataUrl(req.faceImage) : null;
  if (facePart) parts.push({ inlineData: facePart });
  const garmentPart = parseDataUrl(req.garmentImage);
  if (garmentPart) parts.push({ inlineData: garmentPart });

  const response: any = await ai.models.generateContent({
    model: 'gemini-2.0-flash-exp-image-generation',
    contents: [{ role: 'user', parts }],
    config: { responseModalities: ['IMAGE', 'TEXT'] },
  });

  const candidateParts = response?.candidates?.[0]?.content?.parts || [];
  const imgPart = candidateParts.find((p: any) => p.inlineData?.data);
  if (!imgPart) {
    throw new Error('Gemini returned no image');
  }
  return {
    imageUrl: `data:${imgPart.inlineData.mimeType || 'image/png'};base64,${imgPart.inlineData.data}`,
    provider: 'gemini',
    model: 'gemini-2.0-flash-exp-image-generation',
  };
}

async function tryFalAi(req: VirtualTryOnRequest, apiKey: string): Promise<VirtualTryOnResponse> {
  const response = await fetch('https://fal.run/fal-ai/fashn/tryon/v1.5', {
    method: 'POST',
    headers: {
      Authorization: `Key ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model_image: req.bodyImage,
      garment_image: req.garmentImage,
      category: 'auto',
      mode: 'balanced',
    }),
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`fal.ai HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }
  const data: any = await response.json();
  const url = data?.images?.[0]?.url || data?.image?.url;
  if (!url) throw new Error('fal.ai returned no image');
  return { imageUrl: url, provider: 'fal.ai', model: 'fashn-tryon-v1.5' };
}

export async function generateVirtualTryOn(req: VirtualTryOnRequest): Promise<VirtualTryOnResponse> {
  if (!req.bodyImage || !req.garmentName) {
    throw new Error('Missing required bodyImage or garmentName');
  }

  const errors: string[] = [];

  // 1. Primary: Pollinations (enter.pollinations.ai / gen.pollinations.ai)
  const pollinationsKey = process.env.POLLINATIONS_API_KEY;
  if (pollinationsKey && !pollinationsKey.includes('YOUR_')) {
    try {
      return await tryPollinations(req, pollinationsKey);
    } catch (err: any) {
      errors.push(err?.message || 'Pollinations failed');
    }
  }

  // 2. Fallback: fal.ai FASHN v1.5 (if FAL_KEY configured)
  const falKey = process.env.FAL_KEY;
  if (falKey && !falKey.includes('MY_')) {
    try {
      return await tryFalAi(req, falKey);
    } catch (err: any) {
      errors.push(err?.message || 'fal.ai failed');
    }
  }

  // 3. Fallback: OpenRouter (if OPENROUTER_API_KEY configured)
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey && !openRouterKey.includes('MY_')) {
    try {
      const prompt = buildTryOnPrompt(req);
      const refs = [req.bodyImage, req.faceImage || '', req.garmentImage].filter(Boolean);
      return await generateWithOpenRouter(prompt, refs, openRouterKey);
    } catch (err: any) {
      errors.push(err?.message || 'OpenRouter failed');
    }
  }

  // 4. Fallback: Google Gemini (if GEMINI_API_KEY configured)
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey !== 'MY_GEMINI_API_KEY') {
    try {
      return await tryGemini(req, geminiKey);
    } catch (err: any) {
      errors.push(err?.message || 'Gemini failed');
    }
  }

  // 5. Fallback: NVIDIA NIM (if NVIDIA_API_KEY configured)
  const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();
  if (nvidiaKey && !nvidiaKey.includes('MY_')) {
    try {
      return await generateWithNvidia(buildTryOnPrompt(req), nvidiaKey);
    } catch (err: any) {
      errors.push(err?.message || 'NVIDIA failed');
    }
  }

  // 6. Fallback: Bytez (if BYTEZ_API_KEY configured)
  const bytezKey = process.env.BYTEZ_API_KEY?.trim();
  if (bytezKey && !bytezKey.includes('MY_')) {
    try {
      return await generateWithBytez(buildTryOnPrompt(req), bytezKey);
    } catch (err: any) {
      errors.push(err?.message || 'Bytez failed');
    }
  }

  throw new Error(
    errors.length > 0
      ? `All try-on providers failed: ${errors.join(' | ')}`
      : 'No AI image provider key configured (set POLLINATIONS_API_KEY, OPENROUTER_API_KEY, FAL_KEY, GEMINI_API_KEY, NVIDIA_API_KEY, or BYTEZ_API_KEY)'
  );
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body: VirtualTryOnRequest =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const result = await generateVirtualTryOn(body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Virtual try-on generation failed' });
  }
}

export async function handleViteTryOnMiddleware(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const chunks: Buffer[] = [];
  req.on('data', (chunk: Buffer) => chunks.push(chunk));
  req.on('end', async () => {
    res.setHeader('Content-Type', 'application/json');
    try {
      const raw = Buffer.concat(chunks).toString('utf8');
      const body: VirtualTryOnRequest = raw ? JSON.parse(raw) : ({} as VirtualTryOnRequest);
      const result = await generateVirtualTryOn(body);
      res.statusCode = 200;
      res.end(JSON.stringify(result));
    } catch (err: any) {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: err?.message || 'Virtual try-on generation failed' }));
    }
  });
}
