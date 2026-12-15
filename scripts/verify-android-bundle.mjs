import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

// Verify the source map emitted with the embedded Hermes bundle, not merely the
// files copied into the build directory. Router contexts can retain old paths.
export function verifyAndroidSources(sourceMap, build) {
  let verifiedSources = 0;
  for (let index = 0; index < sourceMap.sources.length; index++) {
    const source = sourceMap.sources[index];
    if (source.includes('node_modules/')) continue;
    const match = source.match(/(?:^|\/)((?:app|components|features|lib)\/.*\.[jt]sx?)$/);
    if (!match || !existsSync(join(build, match[1]))) continue;
    if ((source.includes('sahej-android-apk-') && !source.includes(basename(build))) || sourceMap.sourcesContent[index] !== readFileSync(join(build, match[1]), 'utf8')) {
      throw new Error(`Stale JavaScript bundled from ${source}; APK will not be published.`);
    }
    verifiedSources++;
  }
  if (!verifiedSources) throw new Error('No application sources verified in the Android bundle.');
  return verifiedSources;
}
