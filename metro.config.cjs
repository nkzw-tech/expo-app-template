const { getDefaultConfig } = require('expo/metro-config');
const { createHash } = require('node:crypto');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);
const cache = createHash('sha256').update(config.cacheVersion ?? '');
for (const name of ['pnpm-lock.yaml', 'package.json', '.env', '.env.local']) {
  const path = join(__dirname, name);
  if (existsSync(path)) {
    cache.update('\0').update(name).update('\0').update(readFileSync(path));
  }
}

module.exports = withUniwindConfig(
  {
    ...config,
    cacheVersion: cache.digest('hex'),
    resolver: {
      ...config.resolver,
      assetExts: config.resolver.assetExts.filter((ext) => ext !== 'svg'),
      sourceExts: [...config.resolver.sourceExts, 'svg'],
    },
    transformer: {
      ...config.transformer,
      babelTransformerPath: require.resolve('./metro.transformer.cjs'),
    },
  },
  {
    cssEntryFile: './global.css',
    dtsFile: './src/uniwind-types.d.ts',
    polyfills: {
      rem: 16,
    },
  },
);
