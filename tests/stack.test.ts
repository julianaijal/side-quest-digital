import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../content/site.ts';
import { securityHeaders } from '../lib/security-headers.ts';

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

// The job names of a workflow file: the keys indented once under "jobs:".
function workflowJobs(file: string): string[] {
  const source = readFileSync(join('.github/workflows', file), 'utf8');
  const jobsBlock = source.split(/^jobs:\s*$/m)[1] ?? '';
  return [...jobsBlock.matchAll(/^ {2}([a-z0-9-]+):\s*$/gm)].map(([, name]) => name);
}

test('the Stack page automation list covers every workflow job', () => {
  const listed = new Set(
    site.stack.automations.items.flatMap((item) =>
      'workflow' in item ? item.jobs.map((job) => `${item.workflow}#${job}`) : [],
    ),
  );
  const files = readdirSync('.github/workflows').filter((file) => /\.ya?ml$/.test(file));
  const actual = new Set(files.flatMap((file) => workflowJobs(file).map((job) => `${file}#${job}`)));
  for (const job of actual) assert.ok(listed.has(job), `${job} is not on the Stack page`);
  for (const job of listed) assert.ok(actual.has(job), `${job} is on the Stack page but not in .github/workflows`);
});

test('the Stack page only lists packages the site depends on', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const { pkg: name } of site.stack.packages.items) {
    assert.ok(name in deps, `${name} is not in package.json`);
  }
});

test('the Stack page only lists security headers the site sends', () => {
  const sent = new Set(securityHeaders.map((h) => h.key));
  for (const { header } of site.stack.security.items) {
    assert.ok(sent.has(header), `${header} is not in lib/security-headers`);
  }
});
