const { createRequire } = require('node:module');
const { extname } = require('node:path');
const { originalPositionFor, TraceMap } = require('@jridgewell/trace-mapping');
const { createTransformer } = require('react-native-svg-transformer');

const expoRequire = createRequire(require.resolve('expo/package.json'));
const upstreamTransformer = expoRequire('@expo/metro-config/babel-transformer');
const fbteeTransformer = import('@nkzw/fbtee-compiler');
const reactTransformer = import('oxc-transform-react');
const languages = { '.js': 'js', '.jsx': 'jsx', '.ts': 'ts', '.tsx': 'tsx' };

const checkErrors = ({ errors }) => {
  const failures = errors.filter(({ severity }) => severity === 'Error');
  if (failures.length) {
    throw new Error(failures.map(({ codeframe, message }) => codeframe || message).join('\n\n'));
  }
};

// Metro generates source maps from Babel's AST, so remap locations before its plugins run.
const remapLocations = (maps) => () => {
  const traces = maps.filter(Boolean).map((map) => new TraceMap(map));
  const remap = (position) => {
    let { column, line } = position;
    for (const trace of traces) {
      const original = originalPositionFor(trace, { column, line });
      if (original.line == null) {
        return position;
      }
      ({ column, line } = original);
    }
    return { ...position, column, line };
  };

  return {
    visitor: {
      Program(path) {
        path.traverse({
          enter({ node }) {
            if (node.loc) {
              const { end, start } = node.loc;
              node.loc = { ...node.loc, end: remap(end), start: remap(start) };
            }
          },
        });
      },
    },
  };
};

const transform = async (args) => {
  const { filename, options, plugins, src } = args;
  const lang = languages[extname(filename)];
  if (!lang || /[\\/]node_modules[\\/]/.test(filename)) {
    return upstreamTransformer.transform(args);
  }

  const { transformSync: transformFbtee } = await fbteeTransformer;
  const transformOptions = { lang, sourcemap: true, sourceType: 'unambiguous' };
  const translated = transformFbtee(filename, src, transformOptions);
  checkErrors(translated);

  const environment = options.customTransformOptions?.environment;
  const compileReact =
    options.type !== 'script' && environment !== 'node' && environment !== 'react-server';
  let code = translated.code;
  const maps = [translated.map];
  if (compileReact) {
    const { transformSync: transformReact } = await reactTransformer;
    const compiled = transformReact(filename, code, {
      ...transformOptions,
      jsx: 'preserve',
      reactCompiler: {
        customOptOutDirectives: ['widget', 'use no memo', 'use no forget'],
        environment: { enableResetCacheOnSourceFileChanges: options.dev },
        target: '19',
      },
    });
    checkErrors(compiled);
    code = compiled.code;
    maps.unshift(compiled.map);
  }

  return upstreamTransformer.transform({
    ...args,
    plugins: [remapLocations(maps), ...(plugins ?? [])],
    src: code,
  });
};

module.exports.transform = createTransformer({ transform });
