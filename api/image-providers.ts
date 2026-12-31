export interface ProviderImageResult {
  imageUrl: string;
  provider: string;
  model: string;
}

export async function generateWithOpenRouter(
  prompt: string,
  refImages: string[],
  apiKey: string
): Promise<ProviderImageResult> {
  const models = [
    'google/gemini-2.5-flash-image-preview:free',
    'google/gemini-2.5-flash-image',
    'black-forest-labs/flux.2-pro',
  ];

  const userContent: any[] = [{ type: 'text', text: prompt }];
  for (const img of refImages) {
    if (img) {
      userContent.push({ type: 'image_url', image_url: { url: img } });
    }
  }

  let lastErr = 'OpenRouter image generation failed';

  for (const model of models) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          modalities: ['image', 'text'],
          messages: [{ role: 'user', content: userContent }],
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        lastErr = `OpenRouter (${model}) HTTP ${response.status}: ${errText.slice(0, 180)}`;
        continue;
      }

      const data: any = await response.json();
      const msg = data?.choices?.[0]?.message;
      const imgUrl =
        msg?.images?.[0]?.image_url?.url ||
        msg?.images?.[0]?.url ||
        (Array.isArray(msg?.content)
          ? msg.content.find((p: any) => p.type === 'image_url')?.image_url?.url
          : undefined);

      if (imgUrl) {
        return { imageUrl: imgUrl, provider: 'openrouter', model };
      }
      lastErr = `OpenRouter (${model}) returned no image`;
    } catch (err: any) {
      lastErr = `OpenRouter (${model}) error: ${err?.message || 'Network error'}`;
    }
  }

  throw new Error(lastErr);
}

export async function generateWithNvidia(
  prompt: string,
  apiKey: string
): Promise<ProviderImageResult> {
  const endpoints = [
    {
      model: 'black-forest-labs/flux.1-schnell',
      url: 'https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-schnell',
      steps: 4,
    },
    {
      model: 'black-forest-labs/flux.1-dev',
      url: 'https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev',
      steps: 25,
    },
  ];

  let lastErr = 'NVIDIA NIM image generation failed';

  for (const ep of endpoints) {
    try {
      const response = await fetch(ep.url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          prompt,
          seed: 0,
          steps: ep.steps,
          width: 1024,
          height: 1024,
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        lastErr = `NVIDIA (${ep.model}) HTTP ${response.status}: ${errText.slice(0, 180)}`;
        continue;
      }

      const data: any = await response.json();
      const b64 = data?.artifacts?.[0]?.base64;
      if (b64) {
        return {
          imageUrl: b64.startsWith('data:') ? b64 : `data:image/jpeg;base64,${b64}`,
          provider: 'nvidia',
          model: ep.model,
        };
      }
      lastErr = `NVIDIA (${ep.model}) returned empty artifacts`;
    } catch (err: any) {
      lastErr = `NVIDIA (${ep.model}) error: ${err?.message || 'Network error'}`;
    }
  }

  throw new Error(lastErr);
}

export async function generateWithBytez(
  prompt: string,
  apiKey: string
): Promise<ProviderImageResult> {
  const models = [
    'black-forest-labs/FLUX.1-schnell',
    'stabilityai/stable-diffusion-xl-base-1.0',
  ];

  let lastErr = 'Bytez image generation failed';

  for (const model of models) {
    try {
      const response = await fetch(`https://api.bytez.com/models/v2/${model}`, {
        method: 'POST',
        headers: {
          Authorization: apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: prompt }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        lastErr = `Bytez (${model}) HTTP ${response.status}: ${errText.slice(0, 180)}`;
        continue;
      }

      const data: any = await response.json();
      if (data?.error) {
        lastErr = `Bytez (${model}): ${String(data.error).slice(0, 180)}`;
        continue;
      }
      const out = Array.isArray(data?.output) ? data.output[0] : data?.output;
      if (typeof out === 'string' && out.trim()) {
        return {
          imageUrl: out.trim(),
          provider: 'bytez',
          model,
        };
      }
      lastErr = `Bytez (${model}) returned empty output`;
    } catch (err: any) {
      lastErr = `Bytez (${model}) error: ${err?.message || 'Network error'}`;
    }
  }

  throw new Error(lastErr);
}
