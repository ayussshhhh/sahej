import { createClient } from '@supabase/supabase-js';
import { authStorage } from './storage';
import type { Database } from '../../types/supabase';
import { checkAuthConfiguration } from './config';
import { polyfillWebCrypto } from 'expo-standard-web-crypto';

polyfillWebCrypto();

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// Only a publishable/anon key belongs in the app. Never use a service-role key here.
export const authConfigurationError = url || key ? checkAuthConfiguration(url,key) : null;
export const supabase = url && key && !authConfigurationError ? createClient<Database>(url, key, {
  auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'pkce' },
}) : null;
