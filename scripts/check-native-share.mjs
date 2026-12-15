import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('Usage: node scripts/check-native-share.mjs /path/to/prebuilt-project');

const android = readFileSync(join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
assert.match(android, /android.intent.action.SEND"/);
assert.match(android, /android:mimeType="text\/plain"/);
assert.doesNotMatch(android, /android.intent.action.SEND_MULTIPLE/);
assert.match(android, /android:screenOrientation="unspecified"/);
assert.match(android, /android:launchMode="singleTask"/);

console.log('PASS: Android single-text share receiver and orientation configuration verified. Device execution remains separate.');
