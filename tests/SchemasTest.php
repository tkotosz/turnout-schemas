<?php

declare(strict_types=1);

namespace Turnout\Schemas\Tests;

use Opis\JsonSchema\Errors\ErrorFormatter;
use Opis\JsonSchema\Validator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use stdClass;
use Turnout\Schemas\Schemas;

/**
 * The documents the library writes pass; each one changed in one way (`invalid.json`, shared with
 * the JavaScript tests) does not. Validated as a PHP application would: with opis/json-schema.
 */
final class SchemasTest extends TestCase
{
    /** @return iterable<string, array{string}> */
    public static function documents(): iterable
    {
        foreach (glob(__DIR__ . '/documents/*.json') ?: [] as $file) {
            yield basename($file) => [$file];
        }
    }

    #[DataProvider('documents')]
    public function testADocumentTheLibraryWritesPasses(string $file): void
    {
        $document = self::read($file);

        self::assertSame([], self::errors($document, $file));
    }

    /** @return iterable<string, array{string, string, array<string, mixed>, list<string>}> */
    public static function changed(): iterable
    {
        $cases = json_decode((string) file_get_contents(__DIR__ . '/invalid.json'), false, flags: JSON_THROW_ON_ERROR);
        assert(is_array($cases));
        foreach ($cases as $case) {
            assert($case instanceof stdClass && is_string($case->why) && is_string($case->document));
            /** @var array<string, mixed> $set */
            $set = isset($case->set) ? (array) $case->set : [];
            /** @var list<string> $remove */
            $remove = $case->remove ?? [];
            yield $case->why => [$case->why, $case->document, $set, $remove];
        }
    }

    /**
     * @param array<string, mixed> $set by JSON pointer
     * @param list<string> $remove JSON pointers
     */
    #[DataProvider('changed')]
    public function testADocumentChangedInOneWayFails(string $why, string $file, array $set, array $remove): void
    {
        $document = self::read(__DIR__ . "/documents/$file");
        foreach ($set as $pointer => $value) {
            self::change($document, $pointer, $value);
        }
        foreach ($remove as $pointer) {
            self::change($document, $pointer, null, remove: true);
        }

        self::assertNotSame([], self::errors($document, $file), $why);
    }

    public function testAFormatGivesItsSchema(): void
    {
        self::assertSame(
            [Schemas::pipeline(), Schemas::trace(), null],
            [
                Schemas::of('turnout.pipeline/1'),
                Schemas::of('turnout.trace/1'),
                Schemas::of('turnout.pipeline/2'),
            ],
        );
        $schema = self::read(Schemas::pipeline());
        self::assertInstanceOf(stdClass::class, $schema);
        self::assertSame('urn:turnout:pipeline:1', $schema->{'$id'});
    }

    private static function read(string $file): mixed
    {
        return json_decode((string) file_get_contents($file), false, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * @param string $file the document's file: `pipeline-…` or `trace-…`, its schema
     * @return array<mixed> what is wrong, by where
     */
    private static function errors(mixed $document, string $file): array
    {
        $schema = str_starts_with(basename($file), 'trace-') ? Schemas::trace() : Schemas::pipeline();
        $read = self::read($schema);
        self::assertInstanceOf(stdClass::class, $read);
        $error = new Validator()->validate($document, $read)->error();

        return $error === null ? [] : new ErrorFormatter()->formatKeyed($error);
    }

    /** Sets (or removes) what a JSON pointer points to. */
    private static function change(mixed &$document, string $pointer, mixed $value, bool $remove = false): void
    {
        $keys = array_map(
            static fn (string $key): string => str_replace(['~1', '~0'], ['/', '~'], $key),
            explode('/', substr($pointer, 1)),
        );
        $last = array_pop($keys);
        $at = &$document;
        foreach ($keys as $key) {
            if (is_array($at)) {
                self::assertArrayHasKey((int) $key, $at, "no $pointer");
                $at = &$at[(int) $key];
            } else {
                self::assertInstanceOf(stdClass::class, $at, "no $pointer");
                self::assertTrue(property_exists($at, $key), "no $pointer");
                $at = &$at->{$key};
            }
        }
        self::assertTrue($at instanceof stdClass, "no $pointer");
        if ($remove) {
            self::assertTrue(property_exists($at, $last), "no $pointer");
            unset($at->{$last});
        } else {
            $at->{$last} = json_decode(json_encode($value, JSON_THROW_ON_ERROR), false);
        }
    }
}
