/*
 * Copyright Elasticsearch B.V. and contributors
 * SPDX-License-Identifier: Apache-2.0
 */

// Usage: node -r @elastic/opentelemetry-node use-entry-span-names.js

const otel = require('@opentelemetry/api');

const tracer = otel.trace.getTracer('use-entry-span-names');

function serverSpan(name, attributes) {
    tracer.startSpan(name, {kind: otel.SpanKind.SERVER, attributes}).end();
}

serverSpan('GET', {
    'http.request.method': 'GET',
    'url.path': '/users/42/cart',
});
serverSpan('GET', {
    'http.request.method': 'GET',
    'url.path': '/users/73/cart',
});
serverSpan('GET', {'http.request.method': 'GET', 'url.path': '/orders/1'});
serverSpan('GET', {'http.request.method': 'GET', 'url.path': '/Users/42'});
serverSpan('POST', {
    'http.request.method': 'POST',
    'url.path': '/users/42/cart',
});
serverSpan('PURGE', {
    'http.request.method': '_OTHER',
    'http.request.method_original': 'PURGE',
    'url.path': '/purge',
});
serverSpan('HTTP', {'http.request.method': '_OTHER', 'url.path': '/other'});
serverSpan('GET /users/:id', {
    'http.request.method': 'GET',
    'url.path': '/users/42',
});
serverSpan('DELETE', {'http.request.method': 'DELETE'});

for (const kind of [otel.SpanKind.CLIENT, otel.SpanKind.INTERNAL]) {
    tracer
        .startSpan('PUT', {
            kind,
            attributes: {'http.request.method': 'PUT', 'url.path': '/put'},
        })
        .end();
}

for (const name of [
    'process orders-123',
    'x-suffix',
    'aXbYc',
    'acb',
    'abbbb',
    'abbb',
    'lib.[a](b)+^$|\\?x',
    'libX[a](b)+^$|\\?x',
    'tag-😀',
    'tag-ab',
]) {
    tracer.startSpan(name).end();
}

// Remote parent -> entry span -> local children.
const patchOpts = {
    kind: otel.SpanKind.SERVER,
    attributes: {'http.request.method': 'PATCH', 'url.path': '/users/42'},
};
const remoteCtx = otel.trace.setSpanContext(otel.ROOT_CONTEXT, {
    traceId: '0af7651916cd43dd8448eb211c80319c',
    spanId: 'b7ad6b7169203331',
    traceFlags: otel.TraceFlags.SAMPLED,
    isRemote: true,
});
const entrySpan = tracer.startSpan('PATCH', patchOpts, remoteCtx);
const localCtx = otel.trace.setSpan(remoteCtx, entrySpan);
tracer.startSpan('PATCH', patchOpts, localCtx).end();
tracer.startSpan('process orders-456', {}, localCtx).end();
entrySpan.end();
