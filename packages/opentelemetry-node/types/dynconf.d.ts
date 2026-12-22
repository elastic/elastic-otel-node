export type Span = import('@opentelemetry/sdk-trace').Span;
export type SpanExporter = import('@opentelemetry/sdk-trace').SpanExporter;
export type PushMetricExporter = import('@opentelemetry/sdk-metrics').PushMetricExporter;
export type LogRecordExporter = import('@opentelemetry/sdk-logs').LogRecordExporter;
export type DynConfSpanExportersEvent = {
    enabled: boolean;
};
export type DynConfSpanProcessorsEvent = {
    usePathAsEntrySpanName?: boolean;
    entrySpanNameGroups?: string[];
};
export type DynConfMetricExportersEvent = {
    enabled: boolean;
};
export type DynConfLogRecordExportersEvent = {
    enabled: boolean;
};
/**
 * We want exporters (SpanExporter, LogRecordExporter, et al) to be
 * dynamically configurable for some central-config settings.
 *
 * A note in the OTel SDK configuration spec suggests this may eventually be
 * supported (https://opentelemetry.io/docs/specs/otel/configuration/sdk/#config-operations):
 *
 * > TODO: Add operation to update SDK components with new configuration for usage with OpAmp
 *
 * As a workaround for now:
 * 1. We automatically *reach into the internal structure* of OTel JS SDK
 *    components to find the exporter instances, and monkey-patch them. This
 *    works (a) for known SDK exporter classes and (b) for now. Yes this is a
 *    maintenance burden: upstream non-breaking releases could break this.
 * 2. For custom SDK bootstrap code, we export `createDynConf*` utilities that
 *    can be used to wrap particular SDK components for dynamic configuration.
 *
 * To support loose coupling between SDK and dynamically configurable components
 * **diagnostics_channel is used to communicate config changes**. The loose
 * coupling is needed to avoid needing to *register* components with the SDK
 * after the SDK is created.
 */
export function setupDynConf(sdk: any): void;
/**
 * Dynamically configure the SDK's SpanExporters.
 *
 * @param {DynConfSpanExportersEvent} config
 */
export function dynConfSpanExporters(config: DynConfSpanExportersEvent): void;
/**
 * Dynamically configure the SDK's span processing.
 *
 * @param {DynConfSpanProcessorsEvent} config
 */
export function dynConfSpanProcessors(config: DynConfSpanProcessorsEvent): void;
/**
 * Dynamically configure the SDK's metric exporters.
 *
 * @param {DynConfMetricExportersEvent} config
 */
export function dynConfMetricExporters(config: DynConfMetricExportersEvent): void;
/**
 * Dynamically configure the SDK's metric exporters.
 *
 * @param {DynConfLogRecordExportersEvent} config
 */
export function dynConfLogRecordExporters(config: DynConfLogRecordExportersEvent): void;
/**
 * @param {SpanExporter} exporter
 * @returns {SpanExporter}
 */
export function createDynConfSpanExporter(exporter: SpanExporter): SpanExporter;
/**
 * @param {PushMetricExporter} exporter
 * @returns {PushMetricExporter}
 */
export function createDynConfMetricExporter(exporter: PushMetricExporter): PushMetricExporter;
/**
 * @param {LogRecordExporter} exporter
 * @returns {LogRecordExporter}
 */
export function createDynConfLogRecordExporter(exporter: LogRecordExporter): LogRecordExporter;
