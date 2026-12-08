// The TypeScript types of the two documents, generated from the schemas (`npm run types`);
// `--check` fails when the committed types are not what the schemas give.
import { readFile, writeFile } from 'node:fs/promises';
import { compile } from 'json-schema-to-typescript';

const root = new URL('../', import.meta.url);
const options = { bannerComment: '', additionalProperties: false, strictIndexSignatures: false, format: true };

/**
 * The schema as the generator reads it best. A description beside a `$ref` makes it declare the
 * referenced type again under a new name (`Summary1`): the types keep the referenced type's own.
 * The rules by a stage's kind (`allOf` of `if`/`then`) are not types: left to the validators.
 */
function forTypes(schema) {
  if (Array.isArray(schema)) {
    return schema.map(forTypes);
  }
  if (schema === null || typeof schema !== 'object') {
    return schema;
  }
  const entries = Object.entries(schema).filter(
    ([key, value]) =>
      !('$ref' in schema && key === 'description') &&
      !(key === 'allOf' && value.every((rule) => 'if' in rule)),
  );

  return Object.fromEntries(entries.map(([key, value]) => [key, forTypes(value)]));
}

const parts = ['// Generated from the schemas by `npm run types`; do not edit.\n'];
for (const name of ['pipeline', 'trace']) {
  const schema = forTypes(JSON.parse(await readFile(new URL(`${name}.schema.json`, root), 'utf8')));
  parts.push(await compile(schema, schema.title, options));
}
const types = parts.join('\n');
const file = new URL('types/index.d.ts', root);

if (process.argv.includes('--check')) {
  const committed = await readFile(file, 'utf8').catch(() => '');
  if (committed !== types) {
    console.error('types/index.d.ts is not what the schemas give: run `npm run types`');
    process.exit(1);
  }
} else {
  await writeFile(file, types);
}
