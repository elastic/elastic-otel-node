/*
 * Copyright Elasticsearch B.V. and contributors
 * SPDX-License-Identifier: Apache-2.0
 */

const fs = require('fs');
const path = require('path');

const test = require('tape');
const {MockOpAMPServer} = require('@elastic/mockopampserver');

const {
    filterOutDnsNetSpans,
    findObjInArray,
    runTestFixtures,
    findObjsInArray,
} = require('./testutils');
const luggite = require('../lib/luggite');

/**
 * Assert expected telemetry from having run `central-config-gen-telemetry.js`.
 */
function assertCentralConfigGenTelemetry(
    t,
    col,
    expectations = [],
    metricsAfterNs = undefined
) {
    // Expected trace (when all instrs are enabled):
    //  span 53aa39 "manual-span" (SPAN_KIND_INTERNAL, scope=test)
    //  `- span 2c466b "GET" (SPAN_KIND_CLIENT, scope=undici)
    //    `- span 5a94ec "GET" (SPAN_KIND_SERVER, scope=http)
    let spans = filterOutDnsNetSpans(col.sortedSpans);
    let s0, s1, s2;
    if (expectations.includes('spans')) {
        s0 = spans.shift();
        t.equal(s0.name, 'manual-span', 'manual-span');
        t.equal(s0.kind, 'SPAN_KIND_INTERNAL');
        if (expectations.includes('instr-undici')) {
            s1 = spans.shift();
            t.equal(s1.name, 'GET', 'undici span');
            t.equal(s1.kind, 'SPAN_KIND_CLIENT');
            t.equal(s1.attributes['url.path'], '/');
            t.equal(s1.parentSpanId, s0.spanId);
        }
        if (expectations.includes('instr-http')) {
            s2 = spans.shift();
            t.equal(s2.name, 'GET', 'http server span');
            t.equal(s2.kind, 'SPAN_KIND_SERVER');
            t.equal(s2.attributes['url.path'], '/');
            if (s1) {
                t.equal(
                    s2.parentSpanId,
                    s1.spanId,
                    'http server span is child of undici client span'
                );
            }
        }
    }
    t.equal(
        spans.length,
        0,
        `no unexpected extra spans: ${JSON.stringify(spans)}`
    );

    // Check for expected metrics.
    // When doing negative tests, i.e. ensuring that a metric is *not* reported,
    // we need to only consider metrics collected *after* central-config
    // changes were applied. The most reliable way to do this is by passing in
    // `metricsAfterNs` -- this exclude metrics collected before this time.
    const metricsOpts = metricsAfterNs
        ? {afterUnixNano: metricsAfterNs}
        : {lastBatch: true};
    let metrics = col.metrics(metricsOpts);
    if (expectations.includes('metrics')) {
        if (expectations.includes('instr-runtime-node')) {
            t.ok(
                findObjInArray(metrics, 'name', 'nodejs.eventloop.utilization'),
                'instr-runtime-node metric'
            );
        } else {
            t.ok(
                !findObjInArray(
                    metrics,
                    'name',
                    'nodejs.eventloop.utilization'
                ),
                'no instr-runtime-node metrics'
            );
        }
        if (expectations.includes('instr-undici')) {
            t.ok(
                findObjInArray(
                    metrics,
                    'scope.name',
                    '@opentelemetry/instrumentation-undici'
                ),
                'instr-undici metric'
            );
        } else {
            t.ok(
                !findObjInArray(
                    metrics,
                    'scope.name',
                    '@opentelemetry/instrumentation-undici'
                ),
                'no instr-undici metrics'
            );
        }
        if (expectations.includes('instr-http')) {
            t.ok(
                findObjInArray(metrics, 'name', 'http.server.request.duration'),
                'instr-http metric'
            );
        } else {
            t.ok(
                !findObjInArray(
                    metrics,
                    'name',
                    'http.server.request.duration'
                ),
                'no instr-http metrics'
            );
        }
    } else {
        t.equal(
            metrics.length,
            0,
            `no unexpected metrics: ${JSON.stringify(metrics)}`
        );
    }

    let logs = col.logs;
    let rec;
    if (expectations.includes('logs')) {
        rec = logs.shift();
        t.equal(rec.body, 'hi at info level', 'info-level log record');
        t.equal(rec.severityText, 'info');
        if (s0) t.equal(rec.spanId, s0.spanId);
    }
    t.equal(logs.length, 0, `no unexpected app logs: ${JSON.stringify(logs)}`);
}

test('central-config', (suite) => {
    let opampServer = new MockOpAMPServer({
        logLevel: 'warn', // use 'debug' for some debugging of the server
        // logLevel: 'debug',
        hostname: '127.0.0.1',
        port: 0,
        // Tests below require the OpAMP server to be in test mode.
        testMode: true,
    });

    suite.test('setup: MockOpAMPServer', async (t) => {
        await opampServer.start();
    });

    /** @type {import('./testutils').TestFixture[]} */
    var testFixtures = [
        {
            name: 'logging_level',
            args: ['./fixtures/central-config-logging-level.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                };
            },
            // verbose: true,
            checkResult: (t, err, stdout, _stderr) => {
                t.error(err, `exited successfully: err=${err}`);

                const recs = stdout
                    .split(/\r?\n/g)
                    .filter((ln) => ln.startsWith('{'))
                    .map((ln) => JSON.parse(ln));

                // Check that the `diag.*` calls worked as expected.
                t.ok(!findObjInArray(recs, 'msg', 'verbose1'));
                t.ok(!findObjInArray(recs, 'msg', 'debug1'));
                t.ok(findObjInArray(recs, 'msg', 'info1'));
                t.ok(findObjInArray(recs, 'msg', 'warn1'));
                t.ok(findObjInArray(recs, 'msg', 'error1'));

                t.ok(!findObjInArray(recs, 'msg', 'verbose2'));
                t.ok(findObjInArray(recs, 'msg', 'debug2')); // This is the significant one.
                t.ok(findObjInArray(recs, 'msg', 'info2'));
                t.ok(findObjInArray(recs, 'msg', 'warn2'));
                t.ok(findObjInArray(recs, 'msg', 'error2'));

                t.ok(!findObjInArray(recs, 'msg', 'verbose3'));
                t.ok(!findObjInArray(recs, 'msg', 'debug3'));
                t.ok(findObjInArray(recs, 'msg', 'info3'));
                t.ok(findObjInArray(recs, 'msg', 'warn3'));
                t.ok(findObjInArray(recs, 'msg', 'error3'));

                // Also check for some SDK logging of central-config handling.
                const expectedMsgs = [
                    'central-config: set "logging_level" to "debug"',
                    'central-config: reset "logging_level" to "info"',
                ];
                for (let expectedMsg of expectedMsgs) {
                    const rec = findObjInArray(recs, 'msg', expectedMsg);
                    t.ok(rec, `'${expectedMsg}' is in stdout`);
                    t.equal(rec?.level, luggite.INFO);
                }
            },
            checkTelemetry: (t, col) => {
                // Drop the expected `http://127.0.0.1:$port/api/agentConfigMap`
                // API calls made to the OpAMP server by the script.
                let spans = filterOutDnsNetSpans(col.sortedSpans).filter(
                    (s) => {
                        if (
                            s.attributes['url.full']?.endsWith(
                                '/api/agentConfigMap'
                            )
                        ) {
                            return false;
                        }
                        return true;
                    }
                );
                // Should not be any other spans, e.g. for the OpAMP client
                // communication.
                const unexpectedSpans = spans.map((s) => {
                    return {
                        name: s.name,
                        kind: s.kind,
                        attributes: {
                            'url.full': s.attributes['url.full'],
                            'http.response.status_code':
                                s.attributes['http.response.status_code'],
                        },
                    };
                });
                t.equal(
                    spans.length,
                    0,
                    'no unexpected spans: ' + JSON.stringify(unexpectedSpans)
                );
            },
        },

        {
            name: 'opamp_polling_interval',
            args: ['./fixtures/central-config-opamp-polling-interval.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                };
            },
            verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const recs = stdout
                    .split(/\r?\n/g)
                    .filter((ln) => ln.startsWith('{'))
                    .map((ln) => JSON.parse(ln));

                let rec = findObjInArray(
                    recs,
                    'msg',
                    'central-config: set "opamp_polling_interval" to 0.4 seconds'
                );
                t.ok(rec);

                rec = findObjInArray(
                    recs,
                    'msg',
                    'central-config: reset "opamp_polling_interval" to 0.3 seconds'
                );
                t.ok(rec);
            },
        },

        // Use "central-config-gen-telemetry.js" for a few tests. The script
        // will (a) wait for opamp-client events to ensure central config
        // has been received, if any, then (b) execute code that uses http,
        // undici, and pino (covering all 3 telemetry signals).
        //
        // The first test case is a baseline with no central-config. Subsequent
        // tests tweak central-config settings and assert expected differences
        // in received telemetry.
        {
            name: 'central-config-gen-telemetry.js baseline',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: {
                NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                // Skip cloud resource detectors to avoid delay and noise.
                OTEL_NODE_RESOURCE_DETECTORS:
                    'env,host,os,process,serviceinstance,container',
            },
            // verbose: true,
            checkTelemetry: (t, col) => {
                assertCentralConfigGenTelemetry(t, col, [
                    'spans',
                    'metrics',
                    'logs',
                    'instr-runtime-node',
                    'instr-undici',
                    'instr-http',
                ]);
            },
        },
        {
            name: 'central-config: ELASTIC_OTEL_OPAMP_HEADERS',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    // Configure OpAMP usage for testing.
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_OPAMP_HEADERS:
                        'Foo=Bar, Authorization=ApiKey sekrit',
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                opampServer.testReset();
            },
            checkTelemetry: (t, col) => {
                const reqress = opampServer.testGetRequests();
                t.ok(reqress.length > 0);
                for (let reqres of reqress) {
                    t.strictEqual(reqres.req.headers['foo'], 'Bar');
                    t.strictEqual(
                        reqres.req.headers['authorization'],
                        'ApiKey sekrit',
                        'Authorization header'
                    );
                }
            },
        },
        {
            name: 'central-config: deactivate_all_instrumentations=true',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    // Configure OpAMP usage for testing.
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    deactivate_all_instrumentations: 'true',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            verbose: true,
            checkResult: (t, err, stdout, _stderr) => {
                t.error(err, `exited successfully: err=${err}`);
                const recs = stdout
                    .split(/\r?\n/g)
                    .filter((ln) => ln.startsWith('{'))
                    .map((ln) => JSON.parse(ln));
                const pinoRec = findObjInArray(recs, 'msg', 'hi at info level');
                t.ok(pinoRec);
                t.notOk(
                    pinoRec.trace_id || pinoRec.span_id,
                    'pino log record does not have logCorrelation fields'
                );
            },
            checkTelemetry: (t, col) => {
                assertCentralConfigGenTelemetry(t, col, [
                    'spans',
                    'metrics',
                    'logs',
                    // Expect these to be deactivated.
                    // 'instr-runtime-node',
                    // 'instr-undici',
                    // 'instr-http',
                ]);
            },
        },

        {
            name: 'central-config: deactivate_instrumentations=undici,runtime-node',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    deactivate_instrumentations: 'undici, runtime-node',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const ccAppliedRe = /^CENTRAL_CONFIG_APPLIED: (\d+)$/m;
                const ccAppliedStr = ccAppliedRe.exec(stdout)[1];
                const ccAppliedNs = BigInt(ccAppliedStr) * 1000000n;
                assertCentralConfigGenTelemetry(
                    t,
                    col,
                    [
                        'spans',
                        'metrics',
                        'logs',
                        // 'instr-runtime-node',
                        // 'instr-undici',
                        'instr-http',
                    ],
                    ccAppliedNs
                );
            },
        },

        {
            name: 'central-config: deactivate_instrumentations is used if deactivate_all_instrumentations=false',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    deactivate_all_instrumentations: 'false',
                    deactivate_instrumentations: 'undici, runtime-node',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const ccAppliedRe = /^CENTRAL_CONFIG_APPLIED: (\d+)$/m;
                const ccAppliedStr = ccAppliedRe.exec(stdout)[1];
                const ccAppliedNs = BigInt(ccAppliedStr) * 1000000n;
                assertCentralConfigGenTelemetry(
                    t,
                    col,
                    [
                        'spans',
                        'metrics',
                        'logs',
                        // 'instr-runtime-node',
                        // 'instr-undici',
                        'instr-http',
                    ],
                    ccAppliedNs
                );
            },
        },

        {
            name: 'central-config: send_traces=false',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    send_traces: 'false',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const ccAppliedRe = /^CENTRAL_CONFIG_APPLIED: (\d+)$/m;
                const ccAppliedStr = ccAppliedRe.exec(stdout)[1];
                const ccAppliedNs = BigInt(ccAppliedStr) * 1000000n;
                assertCentralConfigGenTelemetry(
                    t,
                    col,
                    [
                        // 'spans',
                        'metrics',
                        'logs',
                        'instr-runtime-node',
                        'instr-undici',
                        'instr-http',
                    ],
                    ccAppliedNs
                );
            },
        },

        {
            name: 'central-config: send_traces=false (bootstrap in code)',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS:
                        '--import ./fixtures/telemetry-custom-span-processors.mjs',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    send_traces: 'false',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const ccAppliedRe = /^CENTRAL_CONFIG_APPLIED: (\d+)$/m;
                const ccAppliedStr = ccAppliedRe.exec(stdout)[1];
                const ccAppliedNs = BigInt(ccAppliedStr) * 1000000n;
                assertCentralConfigGenTelemetry(
                    t,
                    col,
                    [
                        // 'spans',
                        'metrics',
                        'logs',
                        'instr-runtime-node',
                        'instr-undici',
                        'instr-http',
                    ],
                    ccAppliedNs
                );

                // We should *not* get a log.warn like this on stdout:
                //  {"name":"elastic-otel-node","level":40,"msg":"could not setup \"MySpanProcessor\" span processor for dynamic config: use `createDynConfSpanExporter(exporter)` to enable dynamic configuration of your exporter","time":"..."}
                t.notOk(
                    stdout.includes('dynamic config'),
                    'no warning about "dynamic config" in SDK logs'
                );
            },
        },

        {
            name: 'central-config: send_metrics=false',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    send_metrics: 'false',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const ccAppliedRe = /^CENTRAL_CONFIG_APPLIED: (\d+)$/m;
                const ccAppliedStr = ccAppliedRe.exec(stdout)[1];
                const ccAppliedNs = BigInt(ccAppliedStr) * 1000000n;
                assertCentralConfigGenTelemetry(
                    t,
                    col,
                    [
                        'spans',
                        // 'metrics',
                        'logs',
                        'instr-runtime-node',
                        'instr-undici',
                        'instr-http',
                    ],
                    ccAppliedNs
                );
            },
        },

        {
            name: 'central-config: send_logs=false',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    send_logs: 'false',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const ccAppliedRe = /^CENTRAL_CONFIG_APPLIED: (\d+)$/m;
                const ccAppliedStr = ccAppliedRe.exec(stdout)[1];
                const ccAppliedNs = BigInt(ccAppliedStr) * 1000000n;
                assertCentralConfigGenTelemetry(
                    t,
                    col,
                    [
                        'spans',
                        'metrics',
                        // 'logs',
                        'instr-runtime-node',
                        'instr-undici',
                        'instr-http',
                    ],
                    ccAppliedNs
                );
            },
        },

        // This is an attempt at an exhaustive test that
        // `deactivate_all_instrumentations` works as expected for *every*
        // instrumentation -- or at least every one that we've managed to add a
        // test for here.
        {
            name: 'central-config: deactivate_all_instrumentations on all the things',
            args: ['./fixtures/central-config-use-all-the-things.js'],
            skip: () => {
                // https://github.com/elastic/elastic-otel-node/blob/main/packages/opentelemetry-node/TESTING.md#requirements-for-writing-test-files
                const missingEnvVars = ['MONGODB_HOST'].filter(
                    (k) => !process.env[k]
                );
                if (missingEnvVars.length > 0) {
                    return 'missing envvars ' + missingEnvVars.join(', ');
                }
            },
            versionRanges: {
                // https://github.com/mongodb/node-mongodb-native/blob/v7.3.0/package.json#L119
                node: '>=20.19.0',
            },
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    // Configure OpAMP usage for testing.
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            verbose: true,
            checkTelemetry: (t, col) => {
                const spans = filterOutDnsNetSpans(col.sortedSpans);
                const allMetrics = col.metrics();
                const lastMetrics = col.metrics({lastBatch: true});

                // --- Phase A: baseline check on expected telemetry from instrs.
                t.comment('phase A');
                const a = findObjInArray(spans, 'name', 'a');
                const aChildren = findObjsInArray(
                    spans,
                    'parentSpanId',
                    a.spanId
                );
                t.equal(aChildren.length, 3, 'expected num children of "a"');
                let span, metric;

                // pg
                t.ok(
                    findObjInArray(
                        aChildren,
                        'name',
                        'pg.query:SELECT postgres'
                    ),
                    'pg span'
                );
                metric = findObjInArray(
                    allMetrics,
                    'scope.name',
                    '@opentelemetry/instrumentation-pg'
                );
                t.equal(
                    metric.name,
                    'db.client.operation.duration',
                    'pg metric'
                );

                // http.get
                span = findObjInArray(
                    aChildren,
                    'scope.name',
                    '@opentelemetry/instrumentation-http'
                );
                t.equal(span.name, 'GET', 'http.get span');
                metric = findObjInArray(
                    allMetrics,
                    'scope.name',
                    '@opentelemetry/instrumentation-http'
                );
                t.equal(
                    metric.name,
                    'http.client.request.duration',
                    'http.get metric'
                );

                // mongodb
                span = findObjInArray(
                    aChildren,
                    'scope.name',
                    '@opentelemetry/instrumentation-mongodb'
                );
                t.equal(span.name, 'insert test-col', 'mongodb span');
                metric = findObjInArray(
                    allMetrics,
                    'scope.name',
                    '@opentelemetry/instrumentation-mongodb'
                );
                t.equal(
                    metric.name,
                    'db.client.connection.count',
                    'mongodb metric'
                );

                // --- Phase B: should not see telemetry from phase B.
                t.comment('phase B');
                const b = findObjInArray(spans, 'name', 'b');
                const bChildren = findObjsInArray(
                    spans,
                    'parentSpanId',
                    b.spanId
                );
                t.equal(bChildren.length, 0, 'expected num children of "b"');
                t.notOk(
                    findObjInArray(
                        lastMetrics,
                        'scope.name',
                        '@opentelemetry/instrumentation-pg'
                    ),
                    'no pg metrics'
                );
                // Limitations:
                // - The current technique for disabling instr-http is
                //   insufficient to disable its client metrics when client code
                //   has a ref to the previously patched export via:
                //      const {get, request} = require('http');
                //   So we cannot make this assertion:
                //      t.notOk(findObjInArray(allMetrics, 'scope.name', '@opentelemetry/instrumentation-http'), 'no http metrics');
                // - Cannot disable metrics for instr-mongodb.
            },
        },

        {
            name: 'central-config-gen-telemetry.js sampling_rate=0.0',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    sampling_rate: '0.0',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            // verbose: true,
            checkTelemetry: (t, col) => {
                t.equal(col.sortedSpans.length, 0, 'no spans');
            },
        },

        {
            name: 'central-config-gen-telemetry.js sampling_rate=0.0 non-default sampler',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                    OTEL_TRACES_SAMPLER: 'traceidratio',
                    OTEL_TRACES_SAMPLER_ARG: '1.0',
                };
            },
            before: () => {
                const config = {
                    sampling_rate: '0.0',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            // verbose: true,
            checkTelemetry: (t, col, stdout) => {
                t.equal(col.sortedSpans.length, 3, 'got all the spans');
                const recs = stdout
                    .split(/\r?\n/g)
                    .filter((ln) => ln.startsWith('{'))
                    .map((ln) => JSON.parse(ln));
                const rec = findObjInArray(
                    recs,
                    'msg',
                    'could not apply all remote config settings'
                );
                t.ok(rec);
                t.equal(
                    rec.applyErrs[0],
                    'ignoring "sampling_rate" because non-default sampler in use'
                );
            },
        },

        {
            name: 'central-config-gen-telemetry.js sampling_rate=-1.0',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                };
            },
            before: () => {
                const config = {
                    sampling_rate: '-1.0',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            // verbose: true,
            checkTelemetry: (t, col, stdout) => {
                t.equal(col.sortedSpans.length, 3, 'got all the spans');
                const recs = stdout
                    .split(/\r?\n/g)
                    .filter((ln) => ln.startsWith('{'))
                    .map((ln) => JSON.parse(ln));
                const rec = findObjInArray(
                    recs,
                    'msg',
                    'could not apply all remote config settings'
                );
                t.ok(rec);
                t.equal(
                    rec.applyErrs[0],
                    "'sampling_rate' value must be between 0 and 1: -1"
                );
            },
        },

        {
            name: 'central-config-gen-telemetry.js use_path_as_entry_span_name=true entry_span_name_groups',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                    ELASTIC_OTEL_ENTRY_SPAN_NAME_GROUPS: 'GE*',
                };
            },
            before: () => {
                const config = {
                    use_path_as_entry_span_name: 'true',
                    entry_span_name_groups: 'manual-*',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            // verbose: true,
            checkTelemetry: (t, col) => {
                const spans = filterOutDnsNetSpans(col.sortedSpans);
                t.deepEqual(
                    spans.map((s) => `${s.kind} ${s.name}`),
                    [
                        'SPAN_KIND_INTERNAL manual-*',
                        'SPAN_KIND_CLIENT GET',
                        'SPAN_KIND_SERVER GET /',
                    ]
                );
            },
        },

        {
            name: 'central-config-gen-telemetry.js use_path_as_entry_span_name=bogus',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                    ELASTIC_OTEL_ENTRY_SPAN_NAME_GROUPS: 'GE*',
                };
            },
            before: () => {
                const config = {
                    use_path_as_entry_span_name: 'bogus',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            // verbose: true,
            checkTelemetry: (t, col, stdout) => {
                const spans = filterOutDnsNetSpans(col.sortedSpans);
                t.deepEqual(
                    spans.map((s) => `${s.kind} ${s.name}`),
                    [
                        'SPAN_KIND_INTERNAL manual-span',
                        'SPAN_KIND_CLIENT GET',
                        'SPAN_KIND_SERVER GE*',
                    ]
                );
                const recs = stdout
                    .split(/\r?\n/g)
                    .filter((ln) => ln.startsWith('{'))
                    .map((ln) => JSON.parse(ln));
                const rec = findObjInArray(
                    recs,
                    'msg',
                    'could not apply all remote config settings'
                );
                t.ok(rec);
                t.equal(
                    rec.applyErrs[0],
                    'unknown "use_path_as_entry_span_name" value: "bogus"'
                );
            },
        },

        {
            name: 'entry_span_name_groups changes at runtime',
            args: ['./fixtures/central-config-entry-span-name-groups.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampServer.endpoint,
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    ELASTIC_OTEL_ENTRY_SPAN_NAME_GROUPS: 'step-*',
                };
            },
            // verbose: true,
            checkTelemetry: (t, col) => {
                const spans = col.sortedSpans.filter(
                    (s) =>
                        s.scope.name === 'central-config-entry-span-name-groups'
                );
                t.deepEqual(
                    spans.map((s) => s.name),
                    ['step-*', 'started-*', 'step-2', 'step-3', 'step-*']
                );
            },
        },

        // TODO: Test unpatching cases with ESM. Does that work?
    ];

    // Dev Note: use DEV_TEST_FILTER envvar to limit to a subset of fixtures.
    if (process.env.DEV_TEST_FILTER) {
        testFixtures = testFixtures.filter((tf) =>
            tf.name.includes(process.env.DEV_TEST_FILTER)
        );
        suite.ok(
            testFixtures.length > 0,
            'DEV_TEST_FILTER should not result in an *empty* `testFixtures`'
        );
        suite.comment(
            `Filtering "testFixtures" with DEV_TEST_FILTER="${process.env.DEV_TEST_FILTER}"`
        );
    }

    runTestFixtures(suite, testFixtures);

    suite.test('teardown: MockOpAMPServer', async (t) => {
        await opampServer.close();
    });

    suite.end();
});

// This reproduces one of the above test cases, but with the OpAMP server and
// client configured for mTLS.
test('central-config with mTLS', (suite) => {
    const TEST_CERTS_DIR = path.resolve(__dirname, './certs');
    const opampServer = new MockOpAMPServer({
        logLevel: 'warn', // use 'debug' for some debugging of the server
        port: 0,
        // Tests below require the OpAMP server to be in test mode.
        testMode: true,
        // mTLS config:
        ca: fs.readFileSync(path.join(TEST_CERTS_DIR, 'ca.crt')),
        cert: fs.readFileSync(path.join(TEST_CERTS_DIR, 'server.crt')),
        key: fs.readFileSync(path.join(TEST_CERTS_DIR, 'server.key')),
        requestCert: true,
    });
    let opampEndpoint;

    suite.test('setup: MockOpAMPServer', async (t) => {
        await opampServer.start();
        // Unfortunately we cannot use the `opampServer.endpoint` directly.
        // Currently MockOpAMPServer resolves the default `localhost` hostname
        // to the IP address. However, we need to access the server using the
        // "CN" (Common Name) used in the server certificate: "localhost"
        // (see test/certs/regenerate.sh).
        const u = new URL(opampServer.endpoint);
        u.hostname = 'localhost';
        opampEndpoint = u.href;
        t.comment(`mTLS opampEndpoint: ${opampEndpoint}`);
    });

    /** @type {import('./testutils').TestFixture[]} */
    var testFixtures = [
        {
            name: 'central-config: deactivate_instrumentations=undici,runtime-node',
            args: ['./fixtures/central-config-gen-telemetry.js'],
            cwd: __dirname,
            env: () => {
                return {
                    NODE_OPTIONS: '--import @elastic/opentelemetry-node',
                    ELASTIC_OTEL_NODE_ENABLE_LOG_SENDING: 'true',
                    ELASTIC_OTEL_EXPERIMENTAL_OPAMP_HEARTBEAT_INTERVAL: '300',
                    ELASTIC_OTEL_TEST_OPAMP_CLIENT_DIAG_ENABLED: 'true',
                    // Skip cloud resource detectors to avoid delay and noise.
                    OTEL_NODE_RESOURCE_DETECTORS:
                        'env,host,os,process,serviceinstance,container',
                    // Set a short metric export interval to allow the
                    // fixture script to wait for an interval after receiving
                    // central config before proceeding.
                    OTEL_METRIC_EXPORT_INTERVAL: '500',
                    OTEL_METRIC_EXPORT_TIMEOUT: '450',
                    // OpAMP mTLS config
                    ELASTIC_OTEL_OPAMP_ENDPOINT: opampEndpoint,
                    ELASTIC_OTEL_OPAMP_CERTIFICATE: path.join(
                        TEST_CERTS_DIR,
                        'ca.crt'
                    ),
                    ELASTIC_OTEL_OPAMP_CLIENT_CERTIFICATE: path.join(
                        TEST_CERTS_DIR,
                        'client.crt'
                    ),
                    ELASTIC_OTEL_OPAMP_CLIENT_KEY: path.join(
                        TEST_CERTS_DIR,
                        'client.key'
                    ),
                };
            },
            before: () => {
                const config = {
                    deactivate_instrumentations: 'undici, runtime-node',
                };
                opampServer.setAgentConfigMap({
                    configMap: {
                        elastic: {
                            body: Buffer.from(JSON.stringify(config), 'utf8'),
                            contentType: 'application/json',
                        },
                    },
                });
            },
            after: () => {
                opampServer.setAgentConfigMap({configMap: {}});
            },
            checkTelemetry: (t, col, stdout) => {
                const ccAppliedRe = /^CENTRAL_CONFIG_APPLIED: (\d+)$/m;
                const ccAppliedStr = ccAppliedRe.exec(stdout)[1];
                const ccAppliedNs = BigInt(ccAppliedStr) * 1000000n;
                assertCentralConfigGenTelemetry(
                    t,
                    col,
                    [
                        'spans',
                        'metrics',
                        'logs',
                        // 'instr-runtime-node',
                        // 'instr-undici',
                        'instr-http',
                    ],
                    ccAppliedNs
                );
            },
        },
    ];

    runTestFixtures(suite, testFixtures);

    suite.test('teardown: MockOpAMPServer', async (t) => {
        await opampServer.close();
    });

    suite.end();
});
