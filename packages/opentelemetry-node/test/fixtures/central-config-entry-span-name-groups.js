/*
 * Copyright Elasticsearch B.V. and contributors
 * SPDX-License-Identifier: Apache-2.0
 */

// See "central-config-logging-level.js" for usage. This also expects
// `ELASTIC_OTEL_ENTRY_SPAN_NAME_GROUPS=step-*`.

const {
    DIAG_CH_SEND_SUCCESS,
    barrierOpAMPClientDiagEvents,
    setElasticConfig,
} = require('../ccutils');
const otel = require('@opentelemetry/api');

const tracer = otel.trace.getTracer('central-config-entry-span-name-groups');

async function applyConfig(config) {
    await setElasticConfig(config);
    await barrierOpAMPClientDiagEvents(3, [DIAG_CH_SEND_SUCCESS]);
}

async function main() {
    const keepAlive = setInterval(() => {}, 1000); // keep the Node.js process alive

    tracer.startSpan('step-1').end();

    const span = tracer.startSpan('started-before-change');
    await applyConfig({entry_span_name_groups: 'started-*'});
    span.end();
    tracer.startSpan('step-2').end();

    await applyConfig({entry_span_name_groups: ','});
    tracer.startSpan('step-3').end();

    await applyConfig({});
    tracer.startSpan('step-4').end();

    clearInterval(keepAlive);
}

main();
