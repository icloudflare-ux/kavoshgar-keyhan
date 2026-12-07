import { createClient } from '@supabase/supabase-js';
// An atomic database quota shared across all serverless instances. Never fall
// back to a per-process counter: missing migration/config must fail closed.
export async function requireQuota(request: any, response: any, feature: 'gemini' | 'telegram'): Promise<boolean> {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) { response.status(503).json({ error: 'Quota service is not configured.' }); return false; }
  try {
    const client = createClient(url, key, {
      global: { headers: { Authorization: request.headers?.authorization || '' } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await client.rpc('consume_api_quota', { feature_name: feature });
    if (error || typeof data !== 'boolean') throw new Error('Quota unavailable');
    if (!data) {
      response.setHeader('Retry-After', '3600');
      response.status(429).json({ error: 'Request quota exceeded. Try again later.' }); return false;
    }
    return true;
  } catch {
    response.status(503).json({ error: 'Quota service unavailable.' }); return false;
  }
}
