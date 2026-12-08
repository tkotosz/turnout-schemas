<?php

declare(strict_types=1);

namespace Turnout\Schemas;

/**
 * Where the schemas are: a pipeline's document (`turnout.pipeline/1`) and a run's
 * (`turnout.trace/1`), as files to give a JSON Schema validator (draft 2020-12).
 */
final class Schemas
{
    public const string PIPELINE = 'turnout.pipeline/1';
    public const string TRACE = 'turnout.trace/1';

    private function __construct()
    {
    }

    /** The schema of a pipeline's document. */
    public static function pipeline(): string
    {
        return dirname(__DIR__) . '/pipeline.schema.json';
    }

    /** The schema of a run's document. */
    public static function trace(): string
    {
        return dirname(__DIR__) . '/trace.schema.json';
    }

    /** The schema of a format (`turnout.pipeline/1`, `turnout.trace/1`), or null for one not known. */
    public static function of(string $format): ?string
    {
        return match ($format) {
            self::PIPELINE => self::pipeline(),
            self::TRACE => self::trace(),
            default => null,
        };
    }
}
