import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vite-plus/test';

const { transform } = createRequire(import.meta.url)('../../metro.transformer.cjs');
const options = {
  customTransformOptions: { engine: 'hermes', routerRoot: 'src/app' },
  dev: true,
  enableBabelRCLookup: true,
  experimentalImportSupport: true,
  hermesParser: true,
  platform: 'ios',
  projectRoot: process.cwd(),
  type: 'module',
};

test('Metro compiles translations and React while keeping Expo development transforms', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'expo-metro-test-'));
  const filename = join(directory, 'greeting.tsx');
  const src = [
    "import { Text } from 'react-native';",
    '',
    'export function Greeting({ name }: { name: string }) {',
    '  return <Text>{name}: <fbt desc="Greeting">Hello</fbt></Text>;',
    '}',
    'export function worklet() {',
    '  "worklet";',
    '  return 42;',
    '}',
  ].join('\n');

  try {
    writeFileSync(filename, src);
    const { ast } = await transform({ filename, options, src });
    const output = JSON.stringify(ast);
    expect(output).toContain('react/compiler-runtime');
    expect(output).toContain('fbtee');
    expect(output).toContain('__workletHash');
    expect(output).toContain('$RefreshReg$');
    expect(ast.program.body).toContainEqual(
      expect.objectContaining({
        declaration: expect.objectContaining({ id: expect.objectContaining({ name: 'Greeting' }) }),
        loc: expect.objectContaining({ start: expect.objectContaining({ line: 3 }) }),
      }),
    );

    const svg = await transform({
      filename: join(directory, 'icon.svg'),
      options,
      src: '<svg viewBox="0 0 16 16"><path d="M0 0h16v16z"/></svg>',
    });
    expect(JSON.stringify(svg.ast)).toContain('react-native-svg');
  } finally {
    rmSync(directory, { recursive: true });
  }
});
