const expoPreset = require('jest-expo/jest-preset');

module.exports = {
  preset: 'jest-expo',
  transform: { ...expoPreset.transform, '\\.mjs$': expoPreset.transform['\\.[jt]sx?$'] },
  transformIgnorePatterns: expoPreset.transformIgnorePatterns.map(pattern => pattern.replace('(?!(.pnpm|', '(?!(d3-geo|d3-array|internmap|.pnpm|')),
  moduleNameMapper: {
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
};
