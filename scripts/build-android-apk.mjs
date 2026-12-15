import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';
import { verifyAndroidSources } from './verify-android-bundle.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const javaHome = [process.env.JAVA_HOME, '/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home', '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home'].find(path => path && existsSync(join(path, 'bin/java')));
const androidHome = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || join(homedir(), 'Library/Android/sdk');
if (!javaHome || !existsSync(androidHome)) throw new Error('Set JAVA_HOME and ANDROID_HOME to an installed JDK and Android SDK.');
const build = mkdtempSync(join(tmpdir(), 'sahej-android-apk-'));
const env = { ...process.env, JAVA_HOME: javaHome, ANDROID_HOME: androidHome, EXPO_NO_DOTENV: '1', CI: '1' };
for (const file of ['.env.local', '.env']) {
  if (!existsSync(join(root, file))) continue;
  const config = parseEnv(readFileSync(join(root, file), 'utf8'));
  for (const key of ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'EXPO_PUBLIC_SUPABASE_ANON_KEY']) {
    if (!env[key] && config[key]) env[key] = config[key];
  }
}
function command(file, args, cwd = build) {
  return new Promise((resolveCommand, reject) => {
    const child = spawn(file, args, { cwd, env, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolveCommand() : reject(new Error(`${basename(file)} exited with status ${code}. Build retained at ${build}`)));
  });
}
const files = ['app', 'components', 'features', 'lib', 'types', 'plugins', 'assets', 'icons', 'app.json', 'package.json', 'package-lock.json', 'metro.config.js', 'babel.config.js', 'tailwind.config.js', 'tsconfig.json', 'global.css', 'global.css.d.ts', 'nativewind-env.d.ts'];
const hash = createHash('sha256');
function hashTree(path, relative = '') {
  if (statSync(path).isDirectory()) for (const name of readdirSync(path).sort()) hashTree(join(path, name), `${relative}/${name}`);
  else { hash.update(relative); hash.update(readFileSync(path)); }
}
for (const name of files) if (existsSync(join(root, name))) {
  cpSync(join(root, name), join(build, name), { recursive: true }); hashTree(join(root, name), name);
}
// Local test builds exclude .env files, databases, account sessions, user media and git state.
symlinkSync(join(root, 'node_modules'), join(build, 'node_modules'), 'dir');
mkdirSync(join(build, '.metro-cache'), { recursive: true });
mkdirSync(join(build, '.metro-file-map'), { recursive: true });
// Metro must see the real package paths behind the dependency symlink.
writeFileSync(join(build, 'metro.config.js'), readFileSync(join(build, 'metro.config.js'), 'utf8') + `\nmodule.exports.watchFolders = [...(module.exports.watchFolders || []), ${JSON.stringify(join(root, 'node_modules'))}];
// Shared node_modules otherwise reuse transformed Expo Router contexts pointing
// at a previous temporary app. Each snapshot must have its own Metro cache.
module.exports.cacheVersion = __dirname;
module.exports.cacheStores = [new (require('metro-cache').FileStore)({ root: require('node:path').join(__dirname, '.metro-cache') })];
module.exports.fileMapCacheDirectory = require('node:path').join(__dirname, '.metro-file-map');\n`);
console.log(`Android build workspace: ${build}`);
await command(process.execPath, [join(root, 'node_modules/expo/bin/cli'), 'prebuild', '--no-install', '--platform', 'android']);
writeFileSync(join(build, 'android/local.properties'), `sdk.dir=${androidHome}\n`);
await command(join(build, 'android/gradlew'), [':app:assembleRelease', '--no-daemon', '--console=plain', '--max-workers=2', '-PreactNativeArchitectures=arm64-v8a,armeabi-v7a', '-Dorg.gradle.jvmargs=-Xmx3g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8'], join(build, 'android'));
const apk = join(build, 'android/app/build/outputs/apk/release/app-release.apk');
if (!existsSync(apk)) throw new Error(`No APK produced. Inspect ${build}`);
const sourceMap = JSON.parse(readFileSync(join(build, 'android/app/build/generated/sourcemaps/react/release/index.android.bundle.map'), 'utf8'));
const verifiedSources = verifyAndroidSources(sourceMap, build);
console.log(`Verified ${verifiedSources} bundled application sources against the build snapshot.`);
const tools = readdirSync(join(androidHome, 'build-tools')).filter(version => existsSync(join(androidHome, 'build-tools', version, 'apksigner'))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1);
if (!tools) throw new Error('Install Android SDK build-tools to verify the APK signature.');
await command(join(androidHome, 'build-tools', tools, 'apksigner'), ['verify', '--verbose', apk]);
const archive = spawnSync('/usr/bin/unzip', ['-Z1', apk], { encoding: 'utf8' });
if (archive.status !== 0 || !archive.stdout.split('\n').includes('assets/index.android.bundle')) throw new Error('The APK is missing its embedded JavaScript bundle.');
const version = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')).expo.version;
const outputDir = join(root, 'apks', 'sahej'); mkdirSync(outputDir, { recursive: true });
const filename = `Sahej-${version}-${new Date().toISOString().replace(/[:.]/g, '-')}-android-test.apk`;
const output = join(outputDir, filename); cpSync(apk, output);
const sha256 = createHash('sha256').update(readFileSync(output)).digest('hex');
writeFileSync(`${output}.json`, JSON.stringify({ filename, sha256, bytes: statSync(output).size, sourceSha256: hash.digest('hex'), buildWorkspace: build, buildType: 'release', signing: 'Expo development test key; not a production signing identity', architectures: ['arm64-v8a', 'armeabi-v7a'], embeddedJavaScript: true, createdAt: new Date().toISOString() }, null, 2) + '\n');
console.log(`APK: ${output}\nSHA-256: ${sha256}`);
