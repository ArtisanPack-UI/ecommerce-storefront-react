import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SCRIPT = join(__dirname, '..', '..', 'scripts', 'i18n.mjs');
const LOCALES = ['en', 'es', 'fr', 'de', 'pt_BR', 'ja', 'zh_CN', 'it', 'ar'];

const SOURCE = `
import { __, trans_choice } from '@artisanpack-ui/ecommerce-storefront-core';

/**
 * Shows __('A doc-block example') in a comment, which isn't a key.
 */
export function Example({ count, label }: { count: number; label: string }) {
  // __('A line comment')
  const url = 'https://example.test/__(nope)';

  return [
    __('Your cart'),
    __("Order :number", { number: 1 }),
    __(\`It's here\`),
    trans_choice(
      ':count item|:count items',
      count,
      { count },
    ),
    __(label),
    __(\`Hello \${label}\`),
    url,
  ];
}
`;

const KEYS = [
  'Your cart',
  'Order :number',
  "It's here",
  ':count item|:count items',
  'After the tricky bits \u00e9\t',
];

// JSX text with apostrophes and regular expressions holding quotes and braces,
// which a hand-written tokenizer would read as strings.
const TRICKY = `
import { __ } from '@artisanpack-ui/ecommerce-storefront-core';

const quote = /'/g;
const brace = /[{]"/;

export function Tricky() {
  return (
    <p>
      Don't panic. {__('After the tricky bits \\u00e9\\t')} That's all.
    </p>
  );
}
`;

let dir: string;

function write(catalogs: Record<string, Record<string, string>>): string {
  const lang = join(dir, 'lang');

  mkdirSync(lang, { recursive: true });

  for (const locale of LOCALES) {
    writeFileSync(join(lang, `${locale}.json`), JSON.stringify(catalogs[locale] ?? {}));
  }

  return lang;
}

function complete(): Record<string, Record<string, string>> {
  return Object.fromEntries(
    LOCALES.map((locale) => [
      locale,
      Object.fromEntries(KEYS.map((key) => [key, `${locale}: ${key}`])),
    ]),
  );
}

function run(lang: string) {
  return spawnSync(process.execPath, [SCRIPT, '--src', join(dir, 'src'), '--catalogs', lang], {
    encoding: 'utf8',
    env: { ...process.env, GITHUB_ACTIONS: '' },
  });
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'storefront-i18n-'));
  mkdirSync(join(dir, 'src', 'nested'), { recursive: true });
  writeFileSync(join(dir, 'src', 'nested', 'Example.tsx'), SOURCE);
  writeFileSync(join(dir, 'src', 'Example.stories.tsx'), "__('Only in a story');");
  writeFileSync(join(dir, 'src', 'Tricky.tsx'), TRICKY);
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('scripts/i18n.mjs', () => {
  it('passes when every literal key is in all nine catalogs', () => {
    const result = run(write(complete()));

    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/All 5 keys used in .*src are in the nine catalogs/);
  });

  it('fails on a key one catalog lacks, naming the locale and the call', () => {
    const catalogs = complete();

    delete catalogs.ar!['Order :number'];

    const result = run(write(catalogs));

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('lang/ar.json is missing 1 key(s)');
    expect(result.stderr).toMatch(/"Order :number" {2}\(.*Example\.tsx:\d+\)/);
    expect(result.stderr).not.toContain('lang/es.json');
  });

  it('fails on an empty translation', () => {
    const catalogs = complete();

    catalogs.ja!['Your cart'] = ' ';

    const result = run(write(catalogs));

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('lang/ja.json is missing 1 key(s)');
  });

  it('reads multi-line calls and every quote style, and skips comments and stories', () => {
    const catalogs = complete();

    for (const locale of LOCALES) {
      catalogs[locale] = {};
    }

    const result = run(write(catalogs));

    for (const key of KEYS) {
      expect(result.stderr).toContain(JSON.stringify(key));
    }

    expect(result.stderr).not.toContain('doc-block');
    expect(result.stderr).not.toContain('A line comment');
    expect(result.stderr).not.toContain('nope');
    expect(result.stderr).not.toContain('Only in a story');
  });

  it('warns about keys that are not string literals, without failing', () => {
    const result = run(write(complete()));

    expect(result.status).toBe(0);
    expect(
      result.stderr.match(
        /warning: .*Example\.tsx:\d+ __\(\) has a key that isn't a string literal/g,
      ),
    ).toHaveLength(2);
  });

  it('fails on a key that follows JSX apostrophes and regular expressions', () => {
    const catalogs = complete();

    delete catalogs.de!['After the tricky bits \u00e9\t'];

    const result = run(write(catalogs));

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/lang\/de\.json is missing 1 key\(s\)[\s\S]*Tricky\.tsx:\d+/);
  });

  it('stops when the source folder cannot be read', () => {
    const result = spawnSync(
      process.execPath,
      [SCRIPT, '--src', join(dir, 'nowhere'), '--catalogs', write(complete())],
      { encoding: 'utf8' },
    );

    expect(result.status).toBe(2);
  });

  it('stops when an option has no value', () => {
    const result = spawnSync(process.execPath, [SCRIPT, '--ref'], { encoding: 'utf8' });

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('--ref needs a value');
  });

  it('stops when a catalog cannot be read', () => {
    const result = run(join(dir, 'missing'));

    expect(result.status).toBe(2);
  });
});
