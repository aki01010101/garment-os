import type { IncomingMessage, ServerResponse } from 'http';
import {
  generateWithBytez,
  generateWithNvidia,
  generateWithOpenRouter,
} from './image-providers.js';

export interface CatalogModelGenRequest {
  frontImage?: string;
  backImage?: string;
  category: string;
  subCategory: string;
  productName?: string;
  color?: string;
  customPrompt?: string;
  generateCreativeDetail?: boolean;
}

export type GeneratedShotKind =
  | 'front_model'
  | 'back_model'
  | 'three_quarter_model'
  | 'detail_closeup';

export interface GeneratedCatalogShot {
  kind: GeneratedShotKind;
  label: string;
  imageUrl: string;
  provider: string;
  model: string;
}

export interface CatalogModelGenResponse {
  primaryImageUrl: string;
  shots: GeneratedCatalogShot[];
  modelPersona: string;
}

function resolveModelPersona(category: string, subCategory: string, productName?: string): string {
  const cat = (category || '').toLowerCase();
  const sub = `${subCategory || ''} ${productName || ''}`.toLowerCase();

  if (cat.includes('women')) {
    return 'stylish Indian young woman fashion model (mid-20s)';
  }
  if (cat.includes('men')) {
    return 'stylish Indian young man fashion model (mid-20s)';
  }
  if (cat.includes('kid') || cat.includes('boy') || cat.includes('girl')) {
    if (
      sub.includes('girl') ||
      sub.includes('dress') ||
      sub.includes('gown') ||
      sub.includes('skirt') ||
      sub.includes('top')
    ) {
      return 'cheerful Indian young girl fashion model (7-9 years old)';
    }
    return 'cheerful Indian young boy fashion model (7-9 years old)';
  }
  return 'stylish Indian fashion model';
}

function resolveSceneBackdrop(subCategory: string): string {
  const sub = (subCategory || '').toLowerCase();
  if (sub.includes('sweatshirt') || sub.includes('jacket') || sub.includes('hoodie') || sub.includes('jeans')) {
    return 'clean modern minimalist streetwear studio backdrop with soft architectural shadows';
  }
  if (sub.includes('kurti') || sub.includes('cord') || sub.includes('suit') || sub.includes('dress')) {
    return 'warm sunlit boutique editorial studio backdrop with soft neutral tones';
  }
  if (sub.includes('track') || sub.includes('lower') || sub.includes('nicker') || sub.includes('bermuda')) {
    return 'crisp athletic lifestyle studio backdrop with clean directional lighting';
  }
  if (sub.includes('night') || sub.includes('thermal')) {
    return 'soft cozy warm-lit indoor lifestyle studio backdrop';
  }
  return 'clean high-end e-commerce fashion studio backdrop with softbox lighting';
}

function buildShotPrompt(
  kind: GeneratedShotKind,
  req: CatalogModelGenRequest,
  persona: string,
  backdrop: string
): string {
  const garmentDesc = [
    req.color ? `${req.color}` : '',
    req.subCategory || req.category || 'garment',
    req.productName ? `("${req.productName}")` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const extra = req.customPrompt?.trim() ? `Extra styling direction: ${req.customPrompt.trim()}.` : '';
  const fidelity =
    'Preserve the exact garment color, pattern, print/graphic placement, collar, sleeves, and fabric texture from the reference garment image.';

  switch (kind) {
    case 'front_model':
      return [
        `High-resolution e-commerce fashion catalog photograph of a ${persona} wearing the ${garmentDesc} from the reference image.`,
        `Front-facing confident natural standing pose, full upper/three-quarter body framing, looking at camera.`,
        `${fidelity} ${backdrop}. Crisp commercial apparel photography, natural fabric folds.`,
        extra,
      ]
        .filter(Boolean)
        .join(' ');

    case 'back_model':
      return [
        `Creative fashion lookbook photograph showing the BACK view of a ${persona} wearing the ${garmentDesc} from the back reference image.`,
        `Model turned away with a subtle over-the-shoulder glance so the entire back design, back print, and rear fit of the garment are clearly showcased.`,
        `${fidelity} ${backdrop}. Editorial commercial fashion photography.`,
        extra,
      ]
        .filter(Boolean)
        .join(' ');

    case 'three_quarter_model':
      return [
        `Fashion catalog 3/4 side-angle photograph of the ${persona} wearing the ${garmentDesc} from the reference image.`,
        `Dynamic three-quarter side profile pose showing sleeve drape, side silhouette, and tailoring fit.`,
        `${fidelity} ${backdrop}. Sharp studio fashion photography.`,
        extra,
      ]
        .filter(Boolean)
        .join(' ');

    case 'detail_closeup':
      return [
        `Creative macro close-up detail photograph of the ${garmentDesc} from the reference image worn on the model.`,
        `Tight editorial framing highlighting fabric weave texture, stitching craftsmanship, collar/ribbed cuff or print detail with shallow depth of field.`,
        `${fidelity} Soft boutique studio lighting.`,
        extra,
      ]
        .filter(Boolean)
        .join(' ');
  }
}

async function generateWithPollinations(
  prompt: string,
  refImage: string | undefined,
  apiKey: string,
  size = '1024x1280'
): Promise<{ imageUrl: string; provider: string; model: string }> {
  const attempts: { model: string; body: Record<string, any> }[] = refImage
    ? [
        {
          model: 'kontext',
          body: {
            model: 'kontext',
            prompt,
            image: refImage,
            size,
            response_format: 'b64_json',
          },
        },
        {
          model: 'gptimage',
          body: {
            model: 'gptimage',
            prompt,
            image: refImage,
            size: '1024x1024',
            response_format: 'b64_json',
          },
        },
      ]
    : [
        {
          model: 'flux',
          body: {
            model: 'flux',
            prompt,
            size,
            response_format: 'b64_json',
          },
        },
      ];

  let lastErr = 'Pollinations generation failed';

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
        lastErr = `Pollinations (${attempt.model}) HTTP ${response.status}: ${errText.slice(0, 180)}`;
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
      lastErr = `Pollinations (${attempt.model}) returned empty payload`;
    } catch (err: any) {
      lastErr = `Pollinations (${attempt.model}) error: ${err?.message || 'Network error'}`;
    }
  }

  throw new Error(lastErr);
}

async function generateWithGemini(
  prompt: string,
  refImage: string | undefined,
  apiKey: string
): Promise<{ imageUrl: string; provider: string; model: string }> {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });

  const parts: any[] = [{ text: prompt }];
  if (refImage) {
    const m = refImage.match(/^data:([^;]+);base64,(.+)$/);
    if (m) {
      parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
    }
  }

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

async function generateSingleShot(
  kind: GeneratedShotKind,
  label: string,
  refImage: string | undefined,
  req: CatalogModelGenRequest,
  persona: string,
  backdrop: string,
  pollinationsKey?: string,
  geminiKey?: string,
  openRouterKey?: string,
  nvidiaKey?: string,
  bytezKey?: string
): Promise<GeneratedCatalogShot> {
  const prompt = buildShotPrompt(kind, req, persona, backdrop);
  const errors: string[] = [];

  if (pollinationsKey) {
    try {
      const res = await generateWithPollinations(prompt, refImage, pollinationsKey);
      return { kind, label, ...res };
    } catch (e: any) {
      errors.push(e?.message || 'Pollinations failed');
    }
  }

  if (openRouterKey) {
    try {
      const res = await generateWithOpenRouter(prompt, refImage ? [refImage] : [], openRouterKey);
      return { kind, label, ...res };
    } catch (e: any) {
      errors.push(e?.message || 'OpenRouter failed');
    }
  }

  if (geminiKey) {
    try {
      const res = await generateWithGemini(prompt, refImage, geminiKey);
      return { kind, label, ...res };
    } catch (e: any) {
      errors.push(e?.message || 'Gemini failed');
    }
  }

  if (nvidiaKey) {
    try {
      const res = await generateWithNvidia(prompt, nvidiaKey);
      return { kind, label, ...res };
    } catch (e: any) {
      errors.push(e?.message || 'NVIDIA failed');
    }
  }

  if (bytezKey) {
    try {
      const res = await generateWithBytez(prompt, bytezKey);
      return { kind, label, ...res };
    } catch (e: any) {
      errors.push(e?.message || 'Bytez failed');
    }
  }

  throw new Error(errors.join(' | ') || 'No AI image provider key configured');
}

export async function runCatalogModelGen(
  req: CatalogModelGenRequest
): Promise<CatalogModelGenResponse> {
  const pollinationsKey = process.env.POLLINATIONS_API_KEY?.trim();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();
  const bytezKey = process.env.BYTEZ_API_KEY?.trim();

  if (!pollinationsKey && !openRouterKey && !geminiKey && !nvidiaKey && !bytezKey) {
    throw new Error(
      'AI image generation is not configured on the server. Add POLLINATIONS_API_KEY, OPENROUTER_API_KEY, GEMINI_API_KEY, NVIDIA_API_KEY, or BYTEZ_API_KEY in .env.'
    );
  }

  const persona = resolveModelPersona(req.category, req.subCategory, req.productName);
  const backdrop = resolveSceneBackdrop(req.subCategory);
  const includeDetail = req.generateCreativeDetail !== false;

  const jobs: { kind: GeneratedShotKind; label: string; refImage?: string }[] = [];

  if (req.frontImage) {
    jobs.push({ kind: 'front_model', label: 'AI Model Front (Primary)', refImage: req.frontImage });
    if (req.backImage) {
      jobs.push({ kind: 'back_model', label: 'AI Model Back', refImage: req.backImage });
    }
    jobs.push({ kind: 'three_quarter_model', label: 'AI 3/4 Side Angle', refImage: req.frontImage });
    if (includeDetail) {
      jobs.push({ kind: 'detail_closeup', label: 'AI Close-Up Detail', refImage: req.frontImage });
    }
  } else if (req.backImage) {
    jobs.push({ kind: 'back_model', label: 'AI Model Back (Primary)', refImage: req.backImage });
    jobs.push({ kind: 'three_quarter_model', label: 'AI 3/4 Side Angle', refImage: req.backImage });
    if (includeDetail) {
      jobs.push({ kind: 'detail_closeup', label: 'AI Close-Up Detail', refImage: req.backImage });
    }
  } else {
    jobs.push({ kind: 'front_model', label: 'AI Model Front (Primary)', refImage: undefined });
    if (includeDetail) {
      jobs.push({ kind: 'three_quarter_model', label: 'AI 3/4 Side Angle', refImage: undefined });
    }
  }

  const settled = await Promise.allSettled(
    jobs.map((job) =>
      generateSingleShot(
        job.kind,
        job.label,
        job.refImage,
        req,
        persona,
        backdrop,
        pollinationsKey,
        geminiKey,
        openRouterKey,
        nvidiaKey,
        bytezKey
      )
    )
  );

  const shots: GeneratedCatalogShot[] = [];
  const failureReasons: string[] = [];

  for (const res of settled) {
    if (res.status === 'fulfilled') {
      shots.push(res.value);
    } else {
      failureReasons.push(res.reason?.message || 'Shot generation failed');
    }
  }

  if (shots.length === 0) {
    throw new Error(failureReasons[0] || 'All AI model shots failed to generate');
  }

  const primary =
    shots.find((s) => s.kind === 'front_model') ||
    shots.find((s) => s.kind === 'back_model') ||
    shots[0];

  return {
    primaryImageUrl: primary.imageUrl,
    shots,
    modelPersona: persona,
  };
}

function readJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

export async function handleViteCatalogModelGenMiddleware(
  req: IncomingMessage,
  res: ServerResponse
) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }
  try {
    const body = (await readJsonBody(req)) as CatalogModelGenRequest;
    const result = await runCatalogModelGen(body);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result));
  } catch (err: any) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err?.message || 'Catalog model generation failed' }));
  }
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as CatalogModelGenRequest;
    const result = await runCatalogModelGen(body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Catalog model generation failed' });
  }
}
