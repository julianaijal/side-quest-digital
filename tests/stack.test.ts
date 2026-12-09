import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../content/site.ts';

// Every '@type' value written in the app and lib source.
function schemaTypes(): Set<string> {
  const types = new Set<string>();
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.tsx?$/.test(entry.name)) {
        const source = readFileSync(path, 'utf8');
        for (const [, value] of source.matchAll(/'@type':\s*(\[[^\]]*\]|'[^']*')/g)) {
          for (const [, type] of value.matchAll(/'([A-Za-z]+)'/g)) types.add(type);
        }
      }
    }
  };
  walk('app');
  walk('lib');
  return types;
}

test('the Stack page only lists structured data types the site emits', () => {
  const emitted = schemaTypes();
  for (const { where, types } of site.stack.structuredData.items) {
    for (const type of types) assert.ok(emitted.has(type), `${where}: ${type} is not in the source`);
  }
});
