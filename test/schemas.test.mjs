// The same cases as the PHP tests (`tests/`), validated as a JavaScript reader would: with ajv.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const root = new URL('../', import.meta.url);
const read = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));

const ajv = new Ajv2020({ allErrors: true, allowUnionTypes: true });
addFormats(ajv);
const validate = {
  pipeline: ajv.compile(await read('pipeline.schema.json')),
  trace: ajv.compile(await read('trace.schema.json')),
};
const schemaOf = (file) => (file.startsWith('trace-') ? validate.trace : validate.pipeline);

const documents = (await readdir(new URL('tests/documents/', root))).filter((file) => file.endsWith('.json'));

for (const file of documents) {
  test(`a document the library writes passes: ${file}`, async () => {
    const check = schemaOf(file);
    assert.equal(check(await read(`tests/documents/${file}`)), true, JSON.stringify(check.errors));
  });
}

/** Follows a JSON pointer to the object holding its last key. */
function holder(document, pointer) {
  const keys = pointer.slice(1).split('/').map((key) => key.replaceAll('~1', '/').replaceAll('~0', '~'));
  const last = keys.pop();
  let at = document;
  for (const key of keys) {
    assert.ok(at !== null && typeof at === 'object' && key in at, `no ${pointer}`);
    at = at[key];
  }
  assert.ok(at !== null && typeof at === 'object' && !Array.isArray(at), `no ${pointer}`);

  return [at, last];
}

for (const { why, document: file, set = {}, remove = [] } of await read('tests/invalid.json')) {
  test(`a document changed in one way fails: ${why}`, async () => {
    const document = await read(`tests/documents/${file}`);
    for (const [pointer, value] of Object.entries(set)) {
      const [at, key] = holder(document, pointer);
      at[key] = value;
    }
    for (const pointer of remove) {
      const [at, key] = holder(document, pointer);
      assert.ok(key in at, `no ${pointer}`);
      delete at[key];
    }
    assert.equal(schemaOf(file)(document), false, why);
  });
}

test('the committed types are what the schemas give', async () => {
  await promisify(execFile)(process.execPath, [new URL('scripts/types.mjs', root).pathname, '--check']);
});
