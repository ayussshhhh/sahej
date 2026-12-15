import { afterEach, expect, test } from '@jest/globals';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyAndroidSources } from '../../scripts/verify-android-bundle.mjs';

const workspaces = [];
afterEach(() => { for (const path of workspaces.splice(0)) rmSync(path, { recursive: true, force: true }); });
function snapshot() {
  const build = mkdtempSync(join(tmpdir(), 'sahej-android-apk-test-'));
  workspaces.push(build);
  mkdirSync(join(build, 'app'));
  writeFileSync(join(build, 'app/index.tsx'), 'current screen');
  return build;
}

test('PLATFORM: Android artifact verification rejects stale Router workspaces and changed source contents', () => {
  const build = snapshot();
  expect(verifyAndroidSources({ sources: [`${build}/app/index.tsx`], sourcesContent: ['current screen'] }, build)).toBe(1);
  expect(() => verifyAndroidSources({ sources: ['../sahej-android-apk-old/app/index.tsx'], sourcesContent: ['current screen'] }, build)).toThrow('Stale JavaScript');
  expect(() => verifyAndroidSources({ sources: [`${build}/app/index.tsx`], sourcesContent: ['old screen'] }, build)).toThrow('Stale JavaScript');
});

test('PLATFORM: an Android bundle containing only dependencies cannot pass source verification', () => {
  const build = snapshot();
  expect(() => verifyAndroidSources({ sources: ['node_modules/react/index.js'], sourcesContent: ['dependency'] }, build)).toThrow('No application sources verified');
});
