export type PreviewPayload = { title: string | null; description: string | null; imageData: string | null };
export function createPreviewHandler(deps: { authorize: (token: string) => Promise<boolean>; fetchPreview: (url: string) => Promise<PreviewPayload>; origins: string[] }) {
  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get('origin');
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Vary': 'Origin', ...(origin && deps.origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin } : {}), 'Access-Control-Allow-Headers': 'authorization,apikey,content-type,x-client-info', 'Access-Control-Allow-Methods': 'POST,OPTIONS' };
    const result = (value: object, status: number) => new Response(JSON.stringify(value), { status, headers });
    if (origin && !deps.origins.includes(origin)) return result({ error: 'Origin not allowed.' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return result({ error: 'Use POST.' }, 405);
    const token = request.headers.get('authorization');
    if (!token?.startsWith('Bearer ')) return result({ error: 'Sign in to load previews.' }, 401);
    try {
      if (!await deps.authorize(token)) return result({ error: 'Online preview permission is required.' }, 403);
      if (Number(request.headers.get('content-length') || 0) > 12000) return result({ error: 'Request too large.' }, 413);
      const body = await request.text();
      if (body.length > 12000) return result({ error: 'Request too large.' }, 413);
      const data: unknown = JSON.parse(body);
      if (!data || typeof data !== 'object' || !('url' in data) || typeof data.url !== 'string' || data.url.length > 8192) return result({ error: 'Provide one valid web URL.' }, 400);
      const url = new URL(data.url);
      if (url.protocol !== 'https:' || url.username || url.password || url.port && url.port !== '443') return result({ error: 'Use a public HTTPS URL without login details.' }, 400);
      return result(await deps.fetchPreview(url.href), 200);
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof TypeError) return result({ error: 'Invalid preview request.' }, 400);
      return result({ error: 'Preview unavailable for this link. Your saved link is unchanged.' }, 422);
    }
  };
}
