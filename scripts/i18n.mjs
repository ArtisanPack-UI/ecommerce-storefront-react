#!/usr/bin/env node
/**
 * Checks that every string this package translates is in the storefront's catalogs (#12).
 *
 * Usage: node scripts/i18n.mjs [--catalogs <dir>] [--ref <tag>] [--src <dir>]
 *
 * The package ships no catalogs of its own. Its strings go through `__()` and
 * `trans_choice()` from @artisanpack-ui/ecommerce-storefront-core, which read
 * the catalog ecommerce-storefront-inertia embeds in its root view, and that
 * catalog only carries the keys in -inertia's lang/en.json. A key missing there
 * falls back to English in every locale, without an error, so this check
 * fails on any key used in src/ that one of the nine catalogs lacks.
 *
 * The catalogs come from the newest -inertia tag of the release line the -core
 * peer names (`^1.0.0` reads the newest `v1.0.*`), since -inertia, -core and
 * this package share a version. `--ref` names another tag or branch, and
 * `--catalogs` (or the I18N_CATALOGS variable) reads a local lang/ folder,
 * such as a checkout of -inertia where the missing keys are being added.
 * `--src` scans another source folder than src/ (the script's own tests).
 *
 * Calls whose key isn't a string literal can't be checked: they're listed as
 * warnings to review by hand. Files are read with the TypeScript parser, so
 * comments, JSX text and regular expressions never count as calls.
 *
 * Exit codes: 0 when every key is found, 1 when some are missing, 2 when the
 * sources or catalogs can't be read.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const REPOSITORY = 'ArtisanPack-UI/ecommerce-storefront-inertia';
const CORE = '@artisanpack-ui/ecommerce-storefront-core';
const LOCALES = ['en', 'es', 'fr', 'de', 'pt_BR', 'ja', 'zh_CN', 'it', 'ar'];

const TRANSLATORS = ['__', 'trans_choice'];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * The value given for a `--name value` or `--name=value` option.
 */
function option(name) {
  const args = process.argv.slice(2);

  for (let index = 0; index < args.length; index++) {
    if (args[index] === `--${name}`) {
      const value = args[index + 1];

      if (undefined === value || value.startsWith('--')) {
        throw new Error(`--${name} needs a value.`);
      }

      return value;
    }

    if (args[index].startsWith(`--${name}=`)) {
      return args[index].slice(name.length + 3);
    }
  }

  return null;
}

/**
 * Every shipped source file: stories and tests are left out.
 */
function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    if (statSync(path).isDirectory()) {
      return sourceFiles(path);
    }

    return /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) ? [path] : [];
  });
}

/**
 * The keys this package translates, and the calls whose key isn't a literal.
 *
 * @returns {{ keys: Map<string, string[]>, dynamic: Array<{ where: string, path: string, line: number, call: string }> }}
 */
function extract() {
  const keys = new Map();
  const dynamic = [];

  for (const file of sourceFiles(sourceDir)) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    const path = relative(process.cwd(), file);

    const visit = (node) => {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        TRANSLATORS.includes(node.expression.text)
      ) {
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        const where = `${path}:${line}`;
        const [key] = node.arguments;

        if (
          undefined !== key &&
          (ts.isStringLiteral(key) || ts.isNoSubstitutionTemplateLiteral(key))
        ) {
          keys.set(key.text, [...(keys.get(key.text) ?? []), where]);
        } else {
          dynamic.push({ where, path, line, call: node.expression.text });
        }
      }

      ts.forEachChild(node, visit);
    };

    visit(source);
  }

  return { keys, dynamic };
}

/**
 * The newest -inertia tag in the -core peer's release line.
 */
function catalogRef() {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const range = pkg.peerDependencies?.[CORE] ?? '';
  const line = /^\^(\d+)\.(\d+)\.\d+$/.exec(range);

  if (null === line) {
    throw new Error(`The ${CORE} peer range (${range}) is not ^X.Y.0; pass --ref.`);
  }

  const tags = execFileSync(
    'git',
    ['ls-remote', '--tags', `https://github.com/${REPOSITORY}.git`],
    {
      encoding: 'utf8',
    },
  )
    .split('\n')
    .map((row) => /refs\/tags\/v(\d+)\.(\d+)\.(\d+)$/.exec(row))
    .filter((tag) => null !== tag && tag[1] === line[1] && tag[2] === line[2])
    .map((tag) => Number(tag[3]))
    .sort((a, b) => b - a);

  if (0 === tags.length) {
    throw new Error(`${REPOSITORY} has no v${line[1]}.${line[2]}.* tag yet; pass --ref.`);
  }

  return `v${line[1]}.${line[2]}.${tags[0]}`;
}

/**
 * The nine catalogs, keyed by locale.
 *
 * @returns {Promise<{ source: string, catalogs: Map<string, Record<string, string>> }>}
 */
async function catalogs() {
  const dir = option('catalogs') ?? process.env.I18N_CATALOGS ?? null;
  const found = new Map();

  if (null !== dir) {
    for (const locale of LOCALES) {
      found.set(locale, JSON.parse(readFileSync(join(dir, `${locale}.json`), 'utf8')));
    }

    return { source: dir, catalogs: found };
  }

  const ref = option('ref') ?? catalogRef();

  for (const locale of LOCALES) {
    const url = `https://raw.githubusercontent.com/${REPOSITORY}/${encodeURIComponent(ref)}/lang/${locale}.json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Couldn't read ${url} (${response.status}).`);
    }

    found.set(locale, await response.json());
  }

  return { source: `${REPOSITORY}@${ref}`, catalogs: found };
}

const annotate = Boolean(process.env.GITHUB_ACTIONS);

let sourceDir;
let keys;
let dynamic;
let loaded;

try {
  sourceDir = option('src') ?? join(root, 'src');
  ({ keys, dynamic } = extract());
  loaded = await catalogs();
} catch (error) {
  console.error(`::error::${error.message}`);
  process.exit(2);
}

const missing = new Map();

for (const [locale, catalog] of loaded.catalogs) {
  for (const key of keys.keys()) {
    const value = catalog[key];

    if ('string' !== typeof value || '' === value.trim()) {
      missing.set(locale, [...(missing.get(locale) ?? []), key]);
    }
  }
}

for (const call of dynamic) {
  const message = `${call.call}() has a key that isn't a string literal: check its keys are in the catalogs by hand.`;

  console.warn(
    annotate
      ? `::warning file=${call.path},line=${call.line}::${message}`
      : `warning: ${call.where} ${message}`,
  );
}

if (missing.size > 0) {
  let count = 0;

  for (const locale of LOCALES) {
    const list = missing.get(locale) ?? [];

    if (0 === list.length) {
      continue;
    }

    count += list.length;
    console.error(`\nlang/${locale}.json is missing ${list.length} key(s):`);

    for (const key of list.sort((a, b) => a.localeCompare(b, 'en'))) {
      console.error(`  ${JSON.stringify(key)}  (${keys.get(key)[0]})`);
    }
  }

  console.error(
    `\n${count} missing translation(s) in ${loaded.source}. Add the keys to all nine of ecommerce-storefront-inertia's lang/*.json files.`,
  );
  process.exit(1);
}

console.log(
  `All ${keys.size} keys used in ${relative(process.cwd(), sourceDir) || '.'} are in the nine catalogs of ${loaded.source}.`,
);
