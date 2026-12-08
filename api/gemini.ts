import { randomUUID } from 'node:crypto';
import { safeAIDiagnostic } from '../server/aiDiagnostics.js';
import { validAIRequest } from '../server/aiValidation.js';
import { requireQuota } from '../server/quota.js';
import { GoogleGenAI } from '@google/genai';
import { requireUser } from '../server/auth.js';

export default async function handler(request: any, response: any) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }
  const user = await requireUser(request, response);
  if (!user) return;
  // All authenticated accounts can use AI within the shared quota.
  if (!process.env.GEMINI_API_KEY) {
    return response.status(503).json({ error: 'AI service is not configured.' });
  }
  if (!validAIRequest(request.body)) {
    return response.status(400).json({ error: 'Invalid prompt.' });
  }
  const { contents, config } = request.body;
  if (!await requireQuota(request, response, 'gemini')) return;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    if (process.env.GEMINI_API_MODE === 'interactions') {
      const interaction = await ai.interactions.create({
        model: process.env.GEMINI_MODEL || 'models/gemini-4-hydrogen',
        input: contents,
        store: false,
        ...(config?.responseMimeType ? { response_format: { type: 'text' as const, mime_type: config.responseMimeType, schema: config.responseSchema } } : {}),
        generation_config: { max_output_tokens: 8192 },
      }, { timeout: 18000, maxRetries: 0 });
      const text = (interaction.steps || []).flatMap(step =>
        step.type === 'model_output' ? (step.content || []).flatMap(content =>
          content.type === 'text' ? [content.text] : []) : []).join('\n');
      if (!text.trim()) throw new Error('Empty model output');
      return response.status(200).json({ text });
    }
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3-flash-preview',
      contents,
      config: {
        responseMimeType: config?.responseMimeType,
        responseSchema: config?.responseSchema,
        temperature: typeof config?.temperature === 'number' ? Math.min(2, Math.max(0, config.temperature)) : undefined,
        maxOutputTokens: 8192,
        httpOptions: { timeout: 18000 },
      },
    });
    return response.status(200).json({ text: result.text });
  } catch (error: unknown) {
    const reference = randomUUID();
    console.error(JSON.stringify({ event: 'gemini_upstream_failure', reference, apiMode: process.env.GEMINI_API_MODE === 'interactions' ? 'interactions' : 'generateContent', ...safeAIDiagnostic(error) }));
    response.setHeader('X-AI-Error-Reference', reference);
    return response.status(502).json({ error: 'AI service unavailable.', reference });
  }
}
