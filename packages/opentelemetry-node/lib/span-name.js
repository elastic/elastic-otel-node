/*
 * Copyright Elasticsearch B.V. and contributors
 * SPDX-License-Identifier: Apache-2.0
 */

const {SpanKind} = require('@opentelemetry/api');
const {
    ATTR_HTTP_REQUEST_METHOD,
    ATTR_HTTP_REQUEST_METHOD_ORIGINAL,
    ATTR_URL_PATH,
} = require('@opentelemetry/semantic-conventions');

const {log} = require('./logging');

/**
 * @typedef {import('@opentelemetry/sdk-trace').Span} Span
 */

// The semconv span name when `http.request.method` is `_OTHER`.
const UNKNOWN_METHOD_SPAN_NAME = 'HTTP';

const STAR = '*'.codePointAt(0);
const QUESTION_MARK = '?'.codePointAt(0);

/**
 * @param {number} codePoint
 * @returns {number} The length in UTF-16 code units.
 */
function codePointLength(codePoint) {
    return codePoint > 0xffff ? 2 : 1;
}

/**
 * Matches `*` to zero or more code points and `?` to exactly one.
 */
class WildcardMatcher {
    /**
     * @param {string} pattern
     */
    constructor(pattern) {
        this.pattern = pattern;
        this._codePoints = Array.from(pattern, (c) => c.codePointAt(0));
    }

    /**
     * @param {string} str
     * @returns {boolean}
     */
    matches(str) {
        const pattern = this._codePoints;
        let patternIdx = 0;
        let strIdx = 0;
        let starIdx = -1;
        let starEndIdx = 0;
        while (strIdx < str.length) {
            const codePoint = str.codePointAt(strIdx);
            if (pattern[patternIdx] === STAR) {
                starIdx = patternIdx;
                starEndIdx = strIdx;
                patternIdx++;
            } else if (
                pattern[patternIdx] === QUESTION_MARK ||
                pattern[patternIdx] === codePoint
            ) {
                patternIdx++;
                strIdx += codePointLength(codePoint);
            } else if (starIdx !== -1) {
                // Extend only the last `*`, to avoid exponential backtracking.
                starEndIdx += codePointLength(str.codePointAt(starEndIdx));
                strIdx = starEndIdx;
                patternIdx = starIdx + 1;
            } else {
                return false;
            }
        }
        while (pattern[patternIdx] === STAR) {
            patternIdx++;
        }
        return patternIdx === pattern.length;
    }
}

/**
 * Unlike `String#trim()`, this keeps other whitespace, e.g. non-breaking spaces.
 *
 * @param {string} str
 * @returns {string}
 */
function trimConfigStr(str) {
    return str.replace(/^[ \t\r\n]+/, '').replace(/[ \t\r\n]+$/, '');
}

/**
 * @param {string | undefined} str
 * @returns {boolean | null | undefined} `undefined` if not set, `null` if
 *      invalid.
 */
function parseUsePathAsEntrySpanName(str) {
    const val = trimConfigStr(str ?? '').toLowerCase();
    switch (val) {
        case '':
            return undefined;
        case 'true':
            return true;
        case 'false':
            return false;
        default:
            return null;
    }
}

/**
 * @param {string | undefined} str
 * @returns {string[] | undefined} `undefined` if not set. "," is an empty list.
 */
function parseEntrySpanNameGroups(str) {
    if (trimConfigStr(str ?? '') === '') {
        return undefined;
    }
    return str
        .split(',')
        .map(trimConfigStr)
        .filter((s) => s !== '');
}

/**
 * @param {Span} span
 * @returns {boolean}
 */
function isEntrySpan(span) {
    return !span.parentSpanContext || span.parentSpanContext.isRemote === true;
}

/**
 * @param {Span} span
 * @returns {string | undefined}
 */
function nameWithPath(span) {
    if (span.kind !== SpanKind.SERVER) {
        return undefined;
    }
    const method = span.attributes[ATTR_HTTP_REQUEST_METHOD];
    const path = span.attributes[ATTR_URL_PATH];
    if (typeof method !== 'string' || typeof path !== 'string') {
        return undefined;
    }
    if (method === '' || path === '') {
        return undefined;
    }
    // For unknown methods, `@opentelemetry/instrumentation-http` uses the
    // original method as the name, rather than `HTTP`.
    const name = span.name;
    const hasGenericHttpName =
        name === method ||
        name === span.attributes[ATTR_HTTP_REQUEST_METHOD_ORIGINAL] ||
        name === UNKNOWN_METHOD_SPAN_NAME;
    if (!hasGenericHttpName) {
        return undefined;
    }
    return `${name} ${path}`;
}

class SpanNamer {
    constructor() {
        this._usePath = false;
        /** @type {WildcardMatcher[]} */
        this._groups = [];
    }

    /**
     * @param {boolean} usePath
     */
    setUsePathAsEntrySpanName(usePath) {
        this._usePath = usePath;
    }

    /**
     * @param {string[]} patterns
     */
    setEntrySpanNameGroups(patterns) {
        for (const pattern of patterns) {
            if (/^\(\?-?i\)/.test(pattern)) {
                log.warn(
                    `entry span name group "${pattern}": the "(?i)" and "(?-i)" prefixes are matched literally, matching is always case-sensitive`
                );
            } else if (pattern === '*') {
                log.warn('entry span name group "*" matches every entry span');
            }
        }
        this._groups = patterns.map((p) => new WildcardMatcher(p));
    }

    /**
     * @param {Span} span
     */
    rename(span) {
        if (!this._usePath && this._groups.length === 0) {
            return;
        }
        if (!isEntrySpan(span)) {
            return;
        }
        let name = span.name;
        if (this._usePath) {
            name = nameWithPath(span) ?? name;
        }
        for (const group of this._groups) {
            if (group.matches(name)) {
                name = group.pattern;
                break;
            }
        }
        if (name !== span.name) {
            span.updateName(name);
        }
    }
}

module.exports = {
    SpanNamer,
    parseUsePathAsEntrySpanName,
    parseEntrySpanNameGroups,
};
