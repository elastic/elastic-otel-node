export type Span = import('@opentelemetry/sdk-trace').Span;
export class SpanNamer {
    _usePath: boolean;
    /** @type {WildcardMatcher[]} */
    _groups: WildcardMatcher[];
    /**
     * @param {boolean} usePath
     */
    setUsePathAsEntrySpanName(usePath: boolean): void;
    /**
     * @param {string[]} patterns
     */
    setEntrySpanNameGroups(patterns: string[]): void;
    /**
     * @param {Span} span
     */
    rename(span: Span): void;
}
/**
 * @param {string | undefined} str
 * @returns {boolean | null | undefined} `undefined` if not set, `null` if
 *      invalid.
 */
export function parseUsePathAsEntrySpanName(str: string | undefined): boolean | null | undefined;
/**
 * @param {string | undefined} str
 * @returns {string[] | undefined} `undefined` if not set. "," is an empty list.
 */
export function parseEntrySpanNameGroups(str: string | undefined): string[] | undefined;
/**
 * Matches `*` to zero or more code points and `?` to exactly one.
 */
declare class WildcardMatcher {
    /**
     * @param {string} pattern
     */
    constructor(pattern: string);
    pattern: string;
    _codePoints: number[];
    /**
     * @param {string} str
     * @returns {boolean}
     */
    matches(str: string): boolean;
}
export {};
