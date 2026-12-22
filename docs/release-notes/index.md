---
navigation_title: EDOT Node.js
description: Release notes for Elastic Distribution of OpenTelemetry Node.js.
applies_to:
  stack:
  serverless:
    observability:
products:
  - id: cloud-serverless
  - id: observability
  - id: edot-sdk
---

# Elastic Distribution of OpenTelemetry Node.js release notes [edot-nodejs-release-notes]

Review the changes, fixes, and more in each version of Elastic Distribution of OpenTelemetry Node.js (EDOT Node.js).

To check for breaking changes, see [EDOT Node.js Breaking Changes](./breaking-changes.md).

To check for security updates, go to [Security announcements for the Elastic stack](https://discuss.elastic.co/c/announcements/security-announcements/31).

% Release notes include only features, enhancements, and fixes. Add breaking changes, deprecations, and known issues to the applicable release notes sections.
%
% ## version.next [edot-node-X.X.X-release-notes]
%
% ### Features and enhancements [edot-node-X.X.X-features-enhancements]
% *
%
% ### Fixes [edot-node-X.X.X-fixes]
% *

## version.next [edot-node-X.X.X-release-notes]

### Features and enhancements [edot-node-X.X.X-features-enhancements]

* Add `ELASTIC_OTEL_USE_PATH_AS_ENTRY_SPAN_NAME` to name HTTP server entry spans that have no route using the URL path, and `ELASTIC_OTEL_ENTRY_SPAN_NAME_GROUPS` to group entry span names by wildcard patterns. You can change both at runtime with the `use_path_as_entry_span_name` and `entry_span_name_groups` central configuration settings.

## 1.20.3 [edot-node-1.20.3-release-notes]

### Chores [edot-node-1.20.3-chores]

* Update core `@opentelemetry/*` upstream package dependencies to the latest 2.x/0.2xx.0 releases:
    - [`v2.12.2` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.12.2) from opentelemetry-js
    - [`experimental/v0.223.3` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.223.3) from opentelemetry-js

## 1.20.2 [edot-node-1.20.2-release-notes]

### Chores [edot-node-1.20.2-chores]

* Update some runtime deps (undici, systeminformation, import-in-the-middle).
* Update all `@opentelemetry/*` upstream package dependencies to the latest 2.x/0.2xx.0 releases:
    - [`experimental/v0.223.2` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.223.2) from opentelemetry-js

## 1.20.1 [edot-node-1.20.1-release-notes]

### Chores [edot-node-1.20.1-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest 2.x/0.2xx.0 releases:
    - [`v2.12.1` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.12.1) from opentelemetry-js
    - [`experimental/v0.223.1` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.223.1) from opentelemetry-js

## 1.20.0 [edot-node-1.20.0-release-notes]

### Chores [edot-node-1.20.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [opentelemetry-js-contrib release 2026-10-16](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3837#issuecomment-6223563484)
    - [opentelemetry-js-contrib release 2026-10-15](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3805#issuecomment-6203453048)

## 1.19.0 [edot-node-1.19.0-release-notes]

### Chores [edot-node-1.19.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.12.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.12.0) from opentelemetry-js
    - [`experimental/v0.223.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.223.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3719#issuecomment-6042959953)

## 1.18.0 [edot-node-1.18.0-release-notes]

### Chores [edot-node-1.18.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.11.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.11.0) from opentelemetry-js
    - [`experimental/v0.222.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.222.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3638#issuecomment-5483990456)

## 1.17.0 [edot-node-1.17.0-release-notes]

### Chores [edot-node-1.17.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.10.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.10.0) from opentelemetry-js
    - [`experimental/v0.221.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.221.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3596#issuecomment-5051036858)

## 1.16.0 [edot-node-1.16.0-release-notes]

### Features and enhancements [edot-node-1.16.0-features-enhancements]

* Migrate from the deprecated `@opentelemetry/host-metrics` pacakge to the new `@opentelemetry/instrumentation-host-metrics`. This matches the addition of the new instrumentation into `@opentelemetry/auto-instrumentations-node` [v0.77.0 release](https://github.com/open-telemetry/opentelemetry-js-contrib/releases/tag/auto-instrumentations-node-v0.77.0).
  - The `ELASTIC_OTEL_HOST_METRICS_DISABLED` environment variable is now deprecated. Use `OTEL_METRICS_EXPORTER=none` to turn off any metrics exported by EDOT Node.js. Use `OTEL_NODE_DISABLED_INSTRUMENTATIONS=host-metrics` if you only want to disable host metrics while keep sending other metrics.

### Chores [edot-node-1.16.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.9.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.9.0) from opentelemetry-js
    - [`experimental/v0.220.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.220.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3568#issuecomment-4877981891)

* Update other dependencies to resolve security alerts.

## 1.15.0 [edot-node-1.15.0-release-notes]

### Chores [edot-node-1.15.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.8.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.8.0) from opentelemetry-js
    - [`experimental/v0.219.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.219.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3524#issuecomment-4711431551)

* Update other dependencies to resolve security alerts.

## 1.14.0 [edot-node-1.14.0-release-notes]

### Chores [edot-node-1.14.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`experimental/v0.218.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.218.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3508)
    - This includes a security fix to the exporters (removing the dependency on protobufjs@8.0.1).

## 1.13.0 [edot-node-1.13.0-release-notes]

### Chores [edot-node-1.13.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`experimental/v0.217.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.217.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3498#issuecomment-4389865993)
    - This includes a security fix for users of the Prometheus Exporter.

## 1.12.0 [edot-node-1.12.0-release-notes]

### Chores [edot-node-1.12.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.7.1` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.7.1) from opentelemetry-js
    - [`experimental/v0.216.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.216.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3481#issuecomment-4346720287)

## 1.11.0 [edot-node-1.11.0-release-notes]

### Chores [edot-node-1.11.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.7.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.7.0) from opentelemetry-js
    - [`experimental/v0.215.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.215.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3451#issuecomment-4270731672)


## 1.10.0 [edot-node-1.10.0-release-notes]

### Features and enhancements [edot-node-1.10.0-features-enhancements]

* Because `@opentelemetry/instrumentation-fastify` is no longer being maintained, it has been removed from EDOT Node.js. This matches the removal from `@opentelemetry/auto-instrumentations-node`. See the [breaking changes note for this release](./breaking-changes.md#edot-node-1.10.0-breaking-changes) for details on how to switch to `@fastify/otel` instrumentation.
* Change the docker image (`docker.elastic.co/observability/elastic-otel-node`), used primarily for [Kubernetes auto-instrumentation with the OpenTelemetry Operator](/reference/edot-node/setup/k8s.md), to run as the `nonroot` user. This allows using EDOT Node.js in with the OpenTelemetry Operator in Kubernetes clusters configured with a strict pod security policy that disallows running as root (`securityContext.runAsNonRoot`).

### Chores [edot-node-1.10.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.6.1` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.6.1) from opentelemetry-js
    - [`experimental/v0.214.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.214.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3415)
      - Notably, [`@opentelemetry/instrumentation-fastify` is no longer being updated](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3409), in favor of `@fastify/otel`.

## 1.9.0 [edot-node-1.9.0-release-notes]

### Features and enhancements [edot-node-1.9.0-features-enhancements]

* Add environment variables for configuring HTTP header capture. [#1349](https://github.com/elastic/elastic-otel-node/pull/1349)
  * `ELASTIC_OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_REQUEST_HEADERS` - Comma-separated list of HTTP *request* headers to capture on *client* spans.
  * `ELASTIC_OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_RESPONSE_HEADERS` - Comma-separated list of HTTP *response* headers to capture on *client* spans.
  * `ELASTIC_OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_REQUEST_HEADERS` - Comma-separated list of HTTP *request* headers to capture on *server* spans.
  * `ELASTIC_OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_RESPONSE_HEADERS` - Comma-separated list of HTTP *response* headers to capture on *server* spans.

### Chores [edot-node-1.9.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.6.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.6.0) from opentelemetry-js
    - [`experimental/v0.213.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.213.0) from opentelemetry-js
    - [opentelemetry-js-contrib release](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3410)

## 1.8.0 [edot-node-1.8.0-release-notes]

### Fixes [edot-node-1.8.0-fixes]

* Fix the handling of the `deactivate_all_instrumentations` [central configuration](elastic-otel-node://reference/edot-node/configuration.md#central-configuration) setting. If the value is `false`, it is now treated the same as if the setting had not been specified in central configuration. This means that `deactivate_all_instrumentations=false` and `deactivate_instrumentations=foo` will result in the "bar" instrumentation *not* being deactivated, which is the intended behavior. Before this change, `deactivate_all_instrumentations=false` would result in the `deactivate_instrumentations` setting being completely ignored. [#1236](https://github.com/elastic/elastic-otel-node/issues/1236)

### Chores [edot-node-1.8.0-chores]

* Update all `@opentelemetry/*` upstream package dependencies to the latest releases:
    - [`v2.5.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/v2.5.0) from opentelemetry-js
    - [`experimental/v0.211.0` release](https://github.com/open-telemetry/opentelemetry-js/releases/tag/experimental%2Fv0.211.0) from opentelemetry-js
    - [opentelemetry-js-contrib releases](https://github.com/open-telemetry/opentelemetry-js-contrib/releases) up to 2026-01-22

## 1.7.0 [edot-node-1.7.0-release-notes]

### Features and enhancements [edot-node-1.7.0-features-enhancements]

* Add support for TLS/mTLS configuration of the OpAMP client (used for [central configuration](elastic-otel-node://reference/edot-node/configuration.md#central-configuration)). Three new environment variables can be used: `ELASTIC_OTEL_OPAMP_CERTIFICATE`, `ELASTIC_OTEL_OPAMP_CLIENT_CERTIFICATE`, and `ELASTIC_OTEL_OPAMP_CLIENT_KEY`. See [the Configure central configuration doc section](elastic-otel-node://reference/edot-node/configuration.md#configure-central-configuration) for details. [#1044](https://github.com/elastic/elastic-otel-node/issues/1044)

* Improve the "preamble" log message at startup to include some details on envvars set that are relevant to the EDOT Node.js config. This uses an allowlist of non-sensitive envvars to avoid logging sensitive details. [#1018](https://github.com/elastic/elastic-otel-node/issues/1018)

* Add support for the `opamp_polling_interval` setting in Central Configuration. [#1128](https://github.com/elastic/elastic-otel-node/issues/1128)

  While this is supported in the EDOT Node.js SDK, it will only be present in
  the "Agent Configuration" UI of Kibana version 9.3 and later.

### Fixes [edot-node-1.7.0-fixes]

* Update `@opentelemetry/instrumentation-openai` dependency to version 0.7.0 to resolve a possible issue with TypeScript compilation. [opentelemetry-js-contrib#3240](https://github.com/open-telemetry/opentelemetry-js-contrib/issues/3240)

## 1.6.0 [edot-node-1.6.0-release-notes]

### Features and enhancements [edot-node-next-features-enhancements]

* Add support for `ELASTIC_OTEL_OPAMP_HEADERS` environment variable for setting headers for OpAMP requests. This typically would be used to specify authorization for a given `ELASTIC_OTEL_OPAMP_ENDPOINT`, e.g.: `export ELASTIC_OTEL_OPAMP_HEADERS="Authorization=ApiKey sekrit"`. [#1069](https://github.com/elastic/elastic-otel-node/issues/1069)

* HTTP exporters now accept TLS configuration via the env vars `OTEL_EXPORTER_OTLP_CERTIFICATE`, `OTEL_EXPORTER_OTLP_CLIENT_KEY` and `OTEL_EXPORTER_OTLP_CLIENT_CERTIFICATE`. The signal specific vars (`OTEL_EXPORTER_OTLP_TRACES_CERTIFICATE`, ...) are also taken into account.

* Prepend EDOT Node.js product identifier in the `user-agent` for all HTTP and GRPC exporters. ([#1104](https://github.com/elastic/elastic-otel-node/pull/1104))

* Switch back to the upstream resource detector `@opentelemetry/resource-detector-gcp` which covers more environments thanks to Google's [contribution](https://github.com/open-telemetry/opentelemetry-js-contrib/pull/3007).

* Add support for dynamic configuration of the sampling rate of the default logger via the `sampling_rate` variable in Central Configuration. [#1070](https://github.com/elastic/elastic-otel-node/pull/1070)

  While this is supported in the EDOT Node.js SDK, it will only be present in
  the "Agent Configuration" UI of Kibana version 9.3 and later.

### Fixes [edot-node-1.6.0-fixes]

* Update to latest `@opentelemetry/*` dependencies ([#1104](https://github.com/elastic/elastic-otel-node/pull/1104)), which includes a couple of fixes:
    * a bug in `@opentelemetry/otlp-grpc-exporter-base@0.206.0` prevented to set the `user-agent` header in metadata. A [change in the exporter configuration](https://github.com/open-telemetry/opentelemetry-js/pull/5928) fixed it.
    * the context manager and propagation setup is the first thing at the start of the SDK. This prevents detectors from [leaking telemetry](https://github.com/open-telemetry/opentelemetry-js-contrib/issues/2320) since they get the right context.

## 1.5.0 [edot-node-1.5.0-release-notes]

### Chores [edot-node-1.5.0-chores]

* Update to the latest upstream OpenTelemetry JS dependencies. ([#1062](https://github.com/elastic/elastic-otel-node/pull/1062))

* Switch to trusted publishing (https://docs.npmjs.com/trusted-publishers) as a security precaution against supply-chain attacks.

## 1.4.0 [edot-node-1.4.0-release-notes]

### Features and enhancements [edot-node-1.4.0-features-enhancements]

* The Elastic-authored `@elastic/opentelemetry-instrumentation-openai`
  instrumentation has been [upstreamed to OpenTelemetry](https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/instrumentation-openai/).
  EDOT Node.js now uses the `@opentelemetry/instrumentation-openai` package
  to instrument `openai`. The newer package supports instrumenting openai@5 --
  the current major version.
  [#1015](https://github.com/elastic/elastic-otel-node/pull/1015)

    * If you were using `@elastic/opentelemetry-instrumentation-openai` with the
      `OTEL_NODE_ENABLED_INSTRUMENTATIONS` or `OTEL_NODE_ENABLED_INSTRUMENTATIONS`
      environment variables, you should switch to using `openai`. The old value
      will still work until the next major release.

### Fixes [edot-node-1.4.0-fixes]

* Update to latest `@opentelemetry/*` dependencies ([#1027](https://github.com/elastic/elastic-otel-node/pull/1027)), which includes a [fix](https://github.com/open-telemetry/opentelemetry-js/pull/5917) for a bug in `@opentelemetry/otlp-exporter-base@0.204.0` that could break bundling.

## 1.3.0 [edot-node-1.3.0-release-notes]

### Features and enhancements [edot-node-1.3.0-features-enhancements]

* Added `@opentelemetry/instrumentation-oracledb` to the default set of instrumentations.

* New Central Configuration settings. Typically these settings are only useful
  for temporary debugging of telemetry.

    * `send_traces`: A boolean to disable/enable sending of trace telemetry (i.e. spans).
    * `send_metrics`: The same, for the metrics signal.
    * `send_logs`: The same, for the logs signal.

  While these are supported in EDOT Node.js, they will only be present in
  "Agent Configuration" UI of Kibana version 9.2 and later.
  [#928](https://github.com/elastic/elastic-otel-node/pull/928)

* New `ELASTIC_OTEL_CONTEXT_PROPAGATION_ONLY` configuration environment variable.
  Set this to `true` to disable sending of spans, but otherwise continue to
  do context propagation. This can be useful in limited conditions to support
  propagating trace-context through a service to downstream services for
  distributed tracing, but not collect spans from the service. (Note that this
  typically results in incomplete or broken traces in Kibana trace viewer.)
  [#928](https://github.com/elastic/elastic-otel-node/pull/928)

### Fixes [edot-node-1.3.0-fixes]

### Chores [edot-node-1.3.0-chores]

* OTLP export requests (HTTP flavors only) will include an identifier for EDOT Node.js in the User-Agent header.
  [#982](https://github.com/elastic/elastic-otel-node/pull/982)

## 1.2.0 [edot-node-1.2.0]

### Features and enhancements [edot-node-1.2.0-features-enhancements]

- Initial support for Central Configuration: the ability to configure some aspects of EDOT Node.js in running instrumented applications from a central Kibana. This feature is in technical preview. [#834](https://github.com/elastic/elastic-otel-node/pull/834) [#886](https://github.com/elastic/elastic-otel-node/pull/886)

  This release includes support for the following settings: `logging_level`, `deactivate_all_instrumentations`, `deactivate_instrumentations`

### Chores [edot-node-1.2.0-chores]

- Support for instrumenting `redis` version 4 has moved from `@opentelemetry/instrumentation-redis-4` to `@opentelemetry/instrumentation-redis`. If you are using the `OTEL_NODE_ENABLED_INSTRUMENTATIONS` or `OTEL_NODE_DISABLED_INSTRUMENTATIONS` environment variables to control instrumentation of `redis@4` you will need to change from using "redis-4" to "redis".

## 1.1.1 [edot-node-1.1.1-release-notes]

### Fixes [edot-node-1.1.1-fixes]

- Fix publishing so that the "hook.mjs" file is included.
  [#835](https://github.com/elastic/elastic-otel-node/pull/835)

  Without this fix, using `node --import @elastic/opentelemetry-node ...` will
  crash with:

        Cannot find module '.../node_modules/@elastic/opentelemetry-node/hook.mjs' imported from .../node_modules/@elastic/opentelemetry-node/import.mjs


## 1.1.0 [edot-node-1.1.0-release-notes]

### Features and enhancements [edot-node-1.1.0-features-enhancements]

- Added the `ELASTIC_OTEL_HOST_METRICS_DISABLED` environment variable to control whether EDOT Node.js collects host metrics (`process.*`). This means users can turn off host metrics without affecting metrics from instrumentations. [#736](https://github.com/elastic/elastic-otel-node/pull/736)

The `ELASTIC_OTEL_METRICS_DISABLED` environment variable is now deprecated. Use `OTEL_METRICS_EXPORTER=none` to turn off any metrics exported by EDOT Node.js.

- Restored the `@elastic/opentelemetry-node/sdk` entry point. You can use `node --import ./telemetry.mjs app.js` rather than the typical zero-code
`node --import @elastic/opentelemetry-node app.js` method for starting the SDK. [#718](https://github.com/elastic/elastic-otel-node/pull/718).

The `./telemetry.mjs` file uses APIs exported by `@elastic/opentelemetry-node/sdk`
to configure and start the OpenTelemetry Node.js SDK. See `examples/telemetry.mjs`.

::::{warning}
Bootstrapping the Node SDK in code often requires using OpenTelemetry JS APIs that are not yet stable. These APIs might break in minor versions of `@elastic/opentelemetry-node`.
::::

## 1.0.0 [edot-node-1.0.0-release-notes]

### Features and enhancements [edot-node-1.0.0-features-enhancements]

- Default to stable semantic conventions for HTTP instrumentation. [#669](https://github.com/elastic/elastic-otel-node/pull/669).
- Upgraded upstream OTel dependencies to SDK 2.0. This should be non-breaking
  for users of `node --import @elastic/opentelemetry-node my-app.js` to start
  EDOT Node.js for their application. [#663](https://github.com/elastic/elastic-otel-node/pull/663).
- Use `peerDependencies` for `@opentelemetry/api` dependency, and cap it to a  known-supported maximum version, according to [OTel JS guidance for implementors](https://github.com/open-telemetry/opentelemetry-js/issues/4832). [#606](https://github.com/elastic/elastic-otel-node/issues/606).

## 0.7.0 [edot-node-0.7.0-release-notes]

### Features and enhancements [edot-node-0.7.0-features-enhancements]

- Improved ES module (ESM) instrumentation. [#584](https://github.com/elastic/elastic-otel-node/pull/584). As part of this change, using `--require @elastic/opentelemetry-node` will no longer set up a module hook for instrumenting ES modules; only using `--import @elastic/opentelemetry-node` will do so. Use `--import @elastic/opentelemetry-node` to start EDOT Node.js. Using `--require ...` is still valid when you know your application is only using CommonJS modules.
- Added `@opentelemetry/instrumentation-mysql` to the default set of instrumentations.
- Added `@opentelemetry/instrumentation-mysql2` to the default set of instrumentations.
- Added `@opentelemetry/instrumentation-cassandra-driver` to the default set of instrumentations.
- Test that the native instrumentation in `@elastic/elasticsearch@8.15.0` and later works.

## 0.6.0 [edot-node-0.6.0-release-notes]

### Features and enhancements [edot-node-0.6.0-features-enhancements]

- Added `@elastic/opentelemetry-instrumentation-openai` to the default set of instrumentations.

## 0.5.0 [edot-node-0.5.0-release-notes]

### Features and enhancements [edot-node-0.5.0-features-enhancements]

- Bumped `@opentelemetry/*` dependencies.

## 0.4.1 [edot-node-0.4.1-release-notes]

### Fixes [edot-node-0.4.1-fixes]

- Fixed release workflow. v0.4.0 was released without a GitHub releases
  entry.

## 0.4.0 [edot-node-0.4.0-release-notes]

### Features and enhancements [edot-node-0.4.0-features-enhancements]

- A Docker image is now being published that can be used with the OpenTelemetry Operator's support for [auto-instrumentation injection](https://github.com/open-telemetry/opentelemetry-operator/#opentelemetry-auto-instrumentation-injection) ([#374](https://github.com/elastic/elastic-otel-node/pull/374)):

    - `docker.elastic.co/observability/elastic-otel-node:${version}` and `:latest`
      will be published for tagged releases
    - `docker.elastic.co/observability/elastic-otel-node:edge` will be published
      for each push to "main".

## 0.3.0 [edot-node-0.3.0-release-notes]

### Features and enhancements [edot-node-0.3.0-features-enhancements]

- Added the following instrumentations:
    ```
    @opentelemetry/instrumentation-connect
    @opentelemetry/instrumentation-cucumber
    @opentelemetry/instrumentation-dataloader
    @opentelemetry/instrumentation-dns
    @opentelemetry/instrumentation-generic-pool
    @opentelemetry/instrumentation-knex
    @opentelemetry/instrumentation-koa
    @opentelemetry/instrumentation-lru-memoizer
    @opentelemetry/instrumentation-memcached
    @opentelemetry/instrumentation-nestjs-core
    @opentelemetry/instrumentation-net
    @opentelemetry/instrumentation-redis
    @opentelemetry/instrumentation-restify
    @opentelemetry/instrumentation-router
    @opentelemetry/instrumentation-socket.io
    ```
- Bumped minimum supported Node.js version to v14.18.0.

## 0.2.0 [edot-node-0.2.0-release-notes]

### Features and enhancements [edot-node-0.2.0-features-enhancements]

- Added the following `@opentelemetry/instrumentation-*` instrumentations: `hapi`, `aws-sdk`, `redis-4`, `grpc`, `pino`.
- Added cloud and container resource detectors, the same set included in `@opentelemetry/auto-instrumentations-node`. These are enabled by default. Use `OTEL_NODE_RESOURCE_DETECTORS` to set an explicit list of detectors.
- Added missing exporters for logs and metrics signals. This means that `OTEL_EXPORTER_OTLP_PROTOCOL=grpc` and `OTEL_EXPORTER_OTLP_PROTOCOL=http/json` now work. Before this change only the default `http/proto` OTLP export protocol would work by default.

## 0.1.3 [edot-node-0.1.3-release-notes]

### Fixes [edot-node-0.1.3-fixes]

- Correct another issue with "repository.url" setting in package.json, required for npm provenance generation.

## 0.1.2 [edot-node-0.1.2-release-notes]

### Fixes [edot-node-0.1.2-fixes]

Correct "repository.url" setting in package.json, required for npm provenance generation.

## 0.1.1 [edot-node-0.1.1-release-notes]

### Fixes [edot-node-0.1.1-fixes]

- Trimmed files included in published npm package.

## 0.1.0 [edot-node-0.1.0-release-notes]

First release of the Elastic Distribution of OpenTelemetry Node.js.
