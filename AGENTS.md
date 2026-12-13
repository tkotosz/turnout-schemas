# tkotosz/turnout-schemas

The JSON Schemas of the two documents the pipeline library writes (`turnout.pipeline/1`,
`turnout.trace/1`), for PHP and JavaScript alike: a Composer package, not published to npm
(`package.json` is private: it holds the JavaScript tests and the types' generator).

- `pipeline.schema.json`, `trace.schema.json`: the contract. Strict (`additionalProperties: false`):
  a new field means a new format version (before the first release, optional fields such as a
  stage's `file` and `line` were added to `/1`: no reader had been published). Changing one: change the library's writer and its docs
  (`docs/json.md`) with it, run `npm run types`, commit `types/index.d.ts`.
- Tests: `vendor/bin/phpunit` (opis/json-schema), `vendor/bin/phpstan analyse` (level max),
  `vendor/bin/phpcs` (code style, PSR-12, and classes imported with `use`, root-namespace ones
  too; `vendor/bin/phpcbf` fixes what it reports), `npm test` (ajv; also checks `types/index.d.ts` is what the schemas give). Both suites read
  `tests/documents/` (must pass) and `tests/invalid.json` (each case must fail).
- `tests/documents/` are documents the library wrote; when the format changes, write them again
  with the library rather than editing them by hand.
