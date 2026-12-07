export function validAIRequest(body: unknown): body is { contents: string; config?: { responseMimeType?: string; responseSchema?: unknown; temperature?: number } } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  const {contents,config} = body as Record<string, unknown>;
  if (typeof contents !== 'string' || !contents.trim() || contents.length > 40000) return false;
  try { if (new TextEncoder().encode(JSON.stringify(body)).byteLength > 180000) return false; } catch { return false; }
  if (config === undefined) return true;
  if (!config || typeof config !== 'object' || Array.isArray(config)) return false;
  const c = config as Record<string, unknown>;
  if (c.responseMimeType !== undefined && !['application/json','text/plain'].includes(String(c.responseMimeType))) return false;
  if (c.temperature !== undefined && (typeof c.temperature !== 'number' || !Number.isFinite(c.temperature) || c.temperature < 0 || c.temperature > 2)) return false;
  if (c.responseSchema !== undefined) {
    if (!c.responseSchema || typeof c.responseSchema !== 'object' || Array.isArray(c.responseSchema)) return false;
    let nodes = 0;
    const bounded = (value: unknown, depth: number): boolean => {
      if (++nodes > 3000 || depth > 16) return false;
      if (value && typeof value === 'object') return Object.values(value).every(v => bounded(v, depth+1));
      return typeof value !== 'string' || value.length <= 10000;
    };
    if (!bounded(c.responseSchema,0)) return false;
  }
  return true;
}
