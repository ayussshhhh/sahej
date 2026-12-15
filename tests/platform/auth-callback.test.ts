import { expect, test } from '@jest/globals';
import { authCallbackCode } from '../../lib/auth/callback';
import { checkAuthConfiguration } from '../../lib/auth/config';
test('PLATFORM: OAuth callbacks require the exact origin/path and a code; errors and unrelated URLs never create success', () => {
  const target = 'http://localhost:8081/auth/callback';
  expect(authCallbackCode(`${target}?code=test-code`,target)).toBe('test-code');
  expect(() => authCallbackCode('http://localhost:8082/auth/callback?code=wrong-origin',target)).toThrow('Unexpected');
  expect(() => authCallbackCode(`${target}?error=access_denied`,target)).toThrow('declined');
  expect(() => authCallbackCode(target,target)).toThrow('authorization code');
  expect(authCallbackCode('sahej://auth/callback?code=native','sahej://auth/callback')).toBe('native');
});
test('PLATFORM: invalid configuration or server-only keys never enable a client, while public configuration is accepted', () => {
  expect(checkAuthConfiguration()).toMatch(/not configured/);
  expect(checkAuthConfiguration('https://project.supabase.co','sb_secret_not-for-apps')).toMatch(/server secret/);
  const secret = `header.${btoa(JSON.stringify({ role:'service_role' }))}.signature`;
  expect(checkAuthConfiguration('https://project.supabase.co',secret)).toMatch(/Only a publishable/);
  expect(checkAuthConfiguration('http://public.example','sb_publishable_example')).toMatch(/HTTPS/);
  expect(checkAuthConfiguration('https://project.supabase.co','sb_publishable_example')).toBeNull();
});
