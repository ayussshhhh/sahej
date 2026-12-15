const { withAndroidManifest } = require('@expo/config-plugins');

// Register BEFORE expo-sharing: Expo's mod chain then runs this after its generator.
// Keep Expo's native Android receiver; narrow its registration to single text/plain link shares.
module.exports = function withLinkShare(config) {
  return withAndroidManifest(config, result => {
    for (const activity of result.modResults.manifest.application?.flatMap(app => app.activity || []) || []) {
      activity['intent-filter'] = activity['intent-filter']?.filter(filter => !(filter.$?.['expo-sharing-intent-filters'] === 'true' && filter.action?.some(action => action.$?.['android:name'] === 'android.intent.action.SEND_MULTIPLE')));
    }
    return result;
  });
};
