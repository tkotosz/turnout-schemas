# Turnout schemas

[![License](https://poser.pugx.org/tkotosz/turnout-schemas/license)](https://packagist.org/packages/tkotosz/turnout-schemas)
[![Latest Stable Version](https://poser.pugx.org/tkotosz/turnout-schemas/version)](https://packagist.org/packages/tkotosz/turnout-schemas)
[![CI](https://github.com/tkotosz/turnout-schemas/actions/workflows/ci.yml/badge.svg)](https://github.com/tkotosz/turnout-schemas/actions/workflows/ci.yml)

JSON Schemas (draft 2020-12) of the two documents Turnout's pipeline
library writes:

| Format | Schema | What it is |
| --- | --- | --- |
| `turnout.pipeline/1` | [`pipeline.schema.json`](pipeline.schema.json) (`urn:turnout:pipeline:1`) | A pipeline: its stages in order, with both tracks worked out (the value each gives, the errors and where each goes). |
| `turnout.trace/1` | [`trace.schema.json`](trace.schema.json) (`urn:turnout:trace:1`) | One run of a pipeline: every stage it went through, named by the stage's id in the pipeline's document, on the version it ran on. |

Every document names its format (`format`), so a reader picks the schema from the document itself.
The schemas are strict: a field the format does not describe is an error, so a new field comes with
a new format version (`turnout.pipeline/2`).

## In PHP

```sh
composer require --dev tkotosz/turnout-schemas
```

`Turnout\Schemas\Schemas` gives the files' paths, for any JSON Schema validator that reads draft
2020-12 (opis/json-schema, for one):

```php
use Opis\JsonSchema\Validator;
use Turnout\Schemas\Schemas;

$schema = json_decode(file_get_contents(Schemas::of($document->format)));
$valid = new Validator()->validate($document, $schema)->isValid();
```

## In JavaScript and TypeScript

The schemas are not published on npm: take the two schema files and their TypeScript types,
generated from them (`types/index.d.ts`), from this repository, or from the Composer package where
a project has it (`vendor/tkotosz/turnout-schemas/`). There, TypeScript finds the types through a
`paths` entry in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": { "@turnout/schemas/types": ["./vendor/tkotosz/turnout-schemas/types/index.d.ts"] }
  }
}
```

```ts
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import pipelineSchema from './vendor/tkotosz/turnout-schemas/pipeline.schema.json' with { type: 'json' };
import type { PipelineDocument } from '@turnout/schemas/types';

const ajv = new Ajv2020({ allowUnionTypes: true });   // a value kept in full is any JSON
addFormats(ajv);
const isPipeline = ajv.compile<PipelineDocument>(pipelineSchema);
```

The types describe the shape; the rules by a stage's kind (a handler lists the errors it `takes`, a
`choose` holds its `choices`, …) are the schemas' alone.

## Developing

```sh
composer install && vendor/bin/phpunit && vendor/bin/phpstan analyse   # opis/json-schema
vendor/bin/phpcs                                                       # code style (PSR-12, classes imported with use); vendor/bin/phpcbf fixes it
npm install && npm test                                                # ajv, and the types up to date
npm run types                                                          # after changing a schema
```

Both test suites read the same cases: the documents in `tests/documents/` pass, and each change
in `tests/invalid.json` (one document changed in one way) fails.

## License

MIT
