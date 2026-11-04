import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { findPackageJSON } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { fate } from 'react-fate/vite';
import { API, SignatureKind, SymbolFlags, type Type } from 'typescript/unstable/sync';
import { resolveConfig } from 'vite';

const { positionals } = parseArgs({ allowPositionals: true });
if (positionals.length > 1) {
  throw new Error('Usage: vp run prepare:fate -- [server-module]');
}
const serverModule = resolve(positionals[0] ?? '../fate/example/server-prisma/src/trpc/router.ts');
const output = resolve('src/fate/client.generated.ts');
if (!existsSync(serverModule)) {
  throw new Error(
    `Fate server module not found at ${serverModule}. Pass the path to your server module.`,
  );
}
const serverPackage = findPackageJSON(pathToFileURL(serverModule));
const envFile = serverPackage && join(dirname(serverPackage), '.env');
if (envFile && existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

// Expand the server's public types into plain TypeScript so the app can typecheck
// without the server checkout or its dependencies.
function portableContract(serverExport: string, entityNames: Array<string>, generated: string) {
  const api = new API({ cwd: dirname(serverModule) });
  try {
    const project = api
      .updateSnapshot({ openFiles: [serverModule] })
      .getDefaultProjectForFile(serverModule);
    const source = project?.program.getSourceFile(serverModule);
    const checker = project?.checker;
    const module = source && checker?.getSymbolAtLocation(source);
    if (!checker || !module) {
      throw new Error(`Could not read TypeScript exports from ${serverModule}.`);
    }
    const exports = new Map(
      checker
        .getExportsOfModule(module)
        .map((symbol) => [
          symbol.name,
          symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
        ]),
    );
    const entities = entityNames.map((name) => {
      const symbol = exports.get(name);
      if (!symbol) {
        throw new Error(`Export the entity type ${name} from ${serverModule}.`);
      }
      return { name, type: checker.getDeclaredTypeOfSymbol(symbol) };
    });
    const names = new Map(entities.map(({ name, type }) => [type.id, name]));
    const server = exports.get(serverExport);
    const serverType = server && checker.getTypeOfSymbol(server);
    const contract = serverType && checker.getPropertyOfType(serverType, '__api');
    const declaredApi = contract && checker.getTypeOfSymbol(contract);
    const apiType = declaredApi && checker.getNonNullableType(declaredApi);
    if (!apiType || apiType.isErrorType()) {
      throw new Error(`Could not read the API type of ${serverExport} in ${serverModule}.`);
    }
    for (const [, section, name] of generated.matchAll(
      /FateAPI\['(lists|queries|mutations)'\]\['([^']+)'\]/g,
    )) {
      const member = checker.getPropertyOfType(apiType, section);
      const sectionType = member && checker.getTypeOfSymbol(member);
      if (!sectionType || !checker.getPropertyOfType(sectionType, name)) {
        throw new Error(
          `The server's API type is missing ${section}.${name}. Preserve the inferred types when calling createFateServer().`,
        );
      }
    }

    const active = new Set<number>();
    const render = (type: Type, expand = false): string => {
      if (type.isErrorType()) {
        throw new Error('The server contract contains an unresolved type.');
      }
      const name = names.get(type.id);
      if (name && !expand) {
        return name;
      }
      if (type.isUnionType()) {
        const members = type.getTypes();
        return members.length === 2 && members.every((member) => member.isBooleanLiteralType())
          ? 'boolean'
          : members.map((member) => render(member)).join(' | ');
      }
      if (type.isLiteralType()) {
        return typeof type.value === 'bigint' ? `${type.value}n` : JSON.stringify(type.value);
      }
      if (type.isIntrinsicType()) {
        return checker.typeToString(type);
      }
      if (type.isTypeReference() && checker.isArrayType(type)) {
        const container =
          type.getTarget().getSymbol()?.name === 'ReadonlyArray' ? 'ReadonlyArray' : 'Array';
        return `${container}<${render(checker.getTypeArguments(type)[0])}>`;
      }
      if (
        (!type.isObjectType() && !type.isIntersectionType()) ||
        active.has(type.id) ||
        checker.isTupleType(type) ||
        checker.getSignaturesOfType(type, SignatureKind.Call).length
      ) {
        throw new Error(`Cannot export ${checker.typeToString(type)} as a standalone type.`);
      }
      active.add(type.id);
      const members = checker.getPropertiesOfType(type).map((member) => {
        const value = checker.getTypeOfSymbol(member);
        if (!value) {
          throw new Error(`Could not read the type of ${member.name}.`);
        }
        const optional = member.flags & SymbolFlags.Optional ? '?' : '';
        return `${JSON.stringify(member.name)}${optional}: ${render(value)};`;
      });
      for (const index of checker.getIndexInfosOfType(type)) {
        members.push(
          `${index.isReadonly ? 'readonly ' : ''}[key: ${render(index.keyType)}]: ${render(index.valueType)};`,
        );
      }
      active.delete(type.id);
      return members.length ? `{ ${members.join(' ')} }` : 'Record<never, never>';
    };

    return [
      ...entities.map(({ name, type }) => `export type ${name} = ${render(type, true)};`),
      `type FateAPI = ${render(apiType)};`,
    ].join('\n');
  } finally {
    api.close();
  }
}

const temp = await mkdtemp(join(tmpdir(), 'expo-fate-'));
try {
  const generatedFile = join(temp, 'client.ts');
  const plugin = fate({
    generatedFile,
    module: serverModule,
    transport: 'native',
    tsconfigFile: false,
  });
  const config = await resolveConfig({ configFile: false, plugins: [plugin] }, 'serve');
  const load = config.plugins.find(({ name }) => name === '@nkzw/fate')?.load;
  const generate = typeof load === 'function' ? load : load?.handler;
  if (!generate) {
    throw new Error('Could not load the Fate native client generator.');
  }
  await generate.call({} as never, '\0@nkzw/fate/client.ts');
  const generated = await readFile(generatedFile, 'utf8');
  const serverImport = generated.match(/^import type \{ ([^}]+) \} from '[^']+';$/m);
  const apiAlias = 'type FateAPI = InferFateAPI<typeof fateServer>;';
  if (!serverImport || !generated.includes(apiAlias)) {
    throw new Error('Unexpected output from the Fate native client generator.');
  }
  const imports = serverImport[1].split(', ');
  const serverExport = imports.find(
    (name) => name === 'fateServer' || name === 'fate as fateServer',
  );
  if (!serverExport) {
    throw new Error('Could not find the server export in the generated client.');
  }
  const contract = portableContract(
    serverExport.split(' ')[0],
    imports.filter((name) => name !== serverExport),
    generated,
  );
  const source = generated
    .replace(serverImport[0], '')
    .replace(
      /(, mutation)?, type InferFateAPI/,
      generated.includes('mutation<') ? ', mutation' : '',
    )
    .replace('import("@nkzw/fate").Persistence', "import('react-fate').Persistence")
    .replace(apiAlias, contract)
    .replace(/^(const hydrationScope = )(".+") as const;$/m, (_, prefix, value) => {
      const scope = JSON.parse(JSON.parse(value));
      return `${prefix}${JSON.stringify(JSON.stringify({ ...scope, moduleName: 'expo-fate' }))} as const;`;
    });
  const formatted = execFileSync('vp', ['fmt', `--stdin-filepath=${output}`], {
    encoding: 'utf8',
    input: source,
  });
  await mkdir(dirname(output), { recursive: true });
  const pending = await mkdtemp(join(dirname(output), '.prepare-fate-'));
  try {
    const file = join(pending, 'client.tmp');
    await writeFile(file, formatted);
    await rename(file, output);
  } finally {
    await rm(pending, { force: true, recursive: true });
  }
} finally {
  await rm(temp, { force: true, recursive: true });
}
