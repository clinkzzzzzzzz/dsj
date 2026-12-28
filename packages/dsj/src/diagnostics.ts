export interface Position {
  readonly offset: number;
  readonly line: number;
  readonly column: number;
}

export interface SourceRange {
  readonly file: string;
  readonly start: Position;
  readonly end: Position;
}

export interface Diagnostic {
  readonly code: string;
  readonly message: string;
  readonly path: string;
  readonly source?: SourceRange;
}

export class DsjError extends Error {
  constructor(readonly diagnostic: Diagnostic) {
    super(diagnostic.message);
    this.name = "DsjError";
  }
}

export function fail(code: string, path: string, message: string): never {
  throw new DsjError({ code, path, message });
}
