// Generated from the schemas by `npm run types`; do not edit.

/**
 * A type as people read it: short class names (`User`, `list<User>`, `array{user: User}`).
 */
export type TypeName = string;
export type TypeNames = TypeName[];
/**
 * A stage's position: its index in the pipeline (`3`); inside what a stage holds, the holder's id, the held pipeline's key (`0`, a choice's index, a part's name, URL-encoded with its dots too) and the index there (`2.1.0`, `4.user.1`).
 */
export type StageId = string;
export type StageKind =
  "step" | "tee" | "handler" | "pipeline" | "choose" | "all" | "each" | "validateAll" | "validateEach" | "answering";
/**
 * Where something is written: the file, relative to the project (src/Users/GetUser.php; a package's file where the project's vendor/ has it), or its name only. Never a path from a machine's root.
 */
export type File = string;
/**
 * The line in the file: of an __invoke(), method, function or closure.
 */
export type Line = number;
/**
 * The class whose __invoke() makes the pipeline, by its full name.
 */
export type MadeBy = string;
export type TypeKind = "class" | "interface" | "enum";

/**
 * A pipeline (turnout.pipeline/1): its stages in order, with both tracks worked out, so a reader needs no reasoning about types.
 */
export interface PipelineDocument {
  /**
   * What the document is.
   */
  format: "turnout.pipeline/1";
  /**
   * The pipeline's name.
   */
  name: string;
  /**
   * A hash of the rest of the document: the same for the same pipeline, another when anything in it changes.
   */
  version: string;
  inputType: TypeName;
  value: TypeNames;
  errors: TypeNames;
  /**
   * The id of the handler taking BrokenPipe (an exception in any step), if any.
   */
  throws: StageId | null;
  /**
   * Whether a BrokenPipe can leave it.
   */
  broken: boolean;
  stages: Stage[];
  madeBy?: MadeBy;
  file?: File;
  line?: Line;
  /**
   * What the document's type names stand for: each class a stage takes or gives (values, domain errors, a generic's arguments) and the library's own errors, by the short name the document writes. A short name two classes share is left out.
   */
  types?: {
    [k: string]: TypeInfo;
  };
}
export interface Stage {
  id: StageId;
  kind: StageKind;
  /**
   * What people read: the name it was given, its class, a closure's types, a construct's name.
   */
  title: string;
  /**
   * Its class (its full name), its function or method, or a closure with its file's name and line.
   */
  detail: string;
  file?: File;
  line?: Line;
  inputType: TypeName;
  value: TypeNames;
  errors: TypeNames;
  /**
   * Each error it gives → the id of the handler after it that takes it, or `out`.
   */
  routes: {
    [k: string]: StageId | "out";
  };
  /**
   * Whether an exception in it becomes a BrokenPipe.
   */
  breaks: boolean;
  takes?: TypeNames;
  effects?: TypeNames;
  pipeline?: Pipeline;
  /**
   * `answering`: what makes the answers its pipeline's questions get first (a class, a function, a closure with its file's name and line); the questions they do not answer go on to the run's answers.
   */
  answers?: string;
  /**
   * `choose`: the pipelines it tries, in order.
   */
  choices?: Pipeline[];
  /**
   * `all`, `validateAll`: the pipelines it runs, each under its name.
   */
  parts?: Pipeline[];
}
/**
 * A pipeline a stage holds.
 */
export interface Pipeline {
  /**
   * Its name; a part of `all` or `validateAll`: the part's name.
   */
  name: string;
  inputType: TypeName;
  value: TypeNames;
  errors: TypeNames;
  throws: StageId | null;
  broken: boolean;
  stages: Stage[];
  madeBy?: MadeBy;
  file?: File;
  line?: Line;
}
export interface TypeInfo {
  /**
   * Its full name.
   */
  name: string;
  kind: TypeKind;
  file?: File;
  line?: Line;
  /**
   * The first sentence of its doc comment.
   */
  summary?: string;
  /**
   * A class: its public properties and their types (the doc comment's, when it says more).
   */
  fields?: TypeField[];
  /**
   * An enum: its cases.
   */
  cases?: string[];
}
export interface TypeField {
  name: string;
  type: TypeName;
}

/**
 * It ended with a value, with a domain error, or an exception left it.
 */
export type Outcome = "value" | "error" | "thrown";
/**
 * The stage took a value, gave one, or threw; or, in a step marked #[Effects], it asked a question (`asked`, with its `answer`) or reported how far it was (`progress`: only its last report, written when the step ends).
 */
export type EventKind = "in" | "out" | "failed" | "asked" | "progress";

/**
 * One run of a pipeline (turnout.trace/1): every stage it went through, named by the stage's id in the pipeline's document, on the version it ran on.
 */
export interface TraceDocument {
  /**
   * What the document is.
   */
  format: "turnout.trace/1";
  /**
   * The time it was recorded (`20261208-151346-526179`) and a few random characters: sorting by id sorts by time.
   */
  id: string;
  /**
   * The name of the pipeline it ran.
   */
  pipeline: string;
  /**
   * The version of the pipeline's document it ran on.
   */
  version: string;
  /**
   * What people read for the run (`POST /users`), as the application chose it.
   */
  label: string | null;
  /**
   * When it was recorded.
   */
  at: string;
  /**
   * How long it took, in milliseconds.
   */
  ms: number;
  outcome: Outcome;
  /**
   * Something broke (a step threw), or it did not end with a value. A domain error handled on the way is not a failure.
   */
  failed: boolean;
  input: Summary;
  result: Summary;
  events: Event[];
}
/**
 * What a trace keeps of a value: its type, whether it is a domain error or a BrokenPipe, where an exception was thrown, and only when values are kept, a short text and the value itself.
 */
export interface Summary {
  /**
   * A class's short name, `list(3)`, `string`; a BrokenPipe: `BrokenPipe: ` and its exception's class.
   */
  type: string;
  /**
   * It is a domain error.
   */
  error?: true;
  /**
   * It is a BrokenPipe (an exception in a step).
   */
  broken?: true;
  /**
   * An exception, or a BrokenPipe: where it was thrown (`getFile()`, `getLine()`), kept whether values are kept or not.
   */
  at?: {
    /**
     * The file: relative to the project's root when the run was recorded with one (`src/Infrastructure/Users.php`), as PHP gave it otherwise.
     */
    file: string;
    line: number;
    /**
     * When it was thrown in an installed package (under `vendor/`): the nearest place of its stack trace outside `vendor/`, the project's own code that called into the package.
     */
    from?: {
      file: string;
      line: number;
    };
  };
  /**
   * The value, short, as people read it (values kept only).
   */
  text?: string;
  /**
   * The value as data, cut to a depth, a number of items and a length (values kept only): an object as `{"@": its class, field: …}`.
   */
  full?: string | number | boolean | null | unknown[] | {};
}
export interface Event {
  /**
   * The stage's id in the pipeline's document.
   */
  stage: string;
  event: EventKind;
  value: Summary;
  answer?: Summary;
  progress?: Progress;
  /**
   * The time since the run started, in milliseconds.
   */
  ms: number;
}
/**
 * `progress`: how far it was, kept whether values are kept or not.
 */
export interface Progress {
  done: number;
  total: number | null;
  label: string | null;
}
