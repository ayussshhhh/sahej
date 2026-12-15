import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
import { DOMParser } from 'npm:linkedom@0.18.12';
import { createPreviewHandler } from './handler.ts';
import { createPreviewFetcher } from './fetchPreview.ts';
import type { Database } from '../../../types/supabase.ts';

const origins = (Deno.env.get('SAHEJ_ALLOWED_ORIGINS') || 'http://localhost:8081,http://localhost:8082').split(',').map(value => value.trim());
const websiteHosts = (Deno.env.get('SAHEJ_PREVIEW_HOSTS') || 'wikipedia.org,developer.mozilla.org,github.com').split(',').map(value => value.trim()).filter(Boolean);
const handler = createPreviewHandler({
  origins,
  authorize: async token => {
    const client = createClient<Database>(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: token } }, auth: { persistSession: false } });
    const { data, error } = await client.auth.getUser(); if (error || !data.user) return false;
    const permission = await client.from('permissions').select('grant_state').eq('owner_id',data.user.id).eq('operation','online-processing').eq('scope','link-previews').maybeSingle();
    return !permission.error && permission.data?.grant_state === 'granted';
  },
  fetchPreview: createPreviewFetcher({ websiteHosts, parseHtml: (html, base) => {
    const document = new DOMParser().parseFromString(html,'text/html');
    const meta = (name: string) => document.querySelector(`meta[property="${name}"],meta[name="${name}"]`)?.getAttribute('content') || null;
    const image = meta('og:image');
    return { title: meta('og:title') || document.querySelector('title')?.textContent || null, description: meta('og:description') || meta('description'), image: image ? new URL(image,base).href : null };
  } }),
});
Deno.serve(handler);
