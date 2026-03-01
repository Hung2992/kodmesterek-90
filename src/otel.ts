import { WebTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { Resource } from '@opentelemetry/resources';
import { SEMRESATTRS_SERVICE_NAME, SEMRESATTRS_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import { XMLHttpRequestInstrumentation } from '@opentelemetry/instrumentation-xml-http-request';

/**
 * Initialize OpenTelemetry for browser-based tracing.
 * Sends traces to Kubiks observability platform.
 */
export function initializeOtel() {
  const serviceName = 'kodmesterek-90';
  const serviceVersion = '0.0.0';

  // Create a resource to identify the service
  const resource = new Resource({
    [SEMRESATTRS_SERVICE_NAME]: serviceName,
    [SEMRESATTRS_SERVICE_VERSION]: serviceVersion,
  });

  // Create the tracer provider
  const tracerProvider = new WebTracerProvider({ resource });

  // Configure the OTLP exporter for Kubiks
  const otlpExporter = new OTLPTraceExporter({
    url: import.meta.env.VITE_OTEL_EXPORTER_OTLP_ENDPOINT || 'https://ingest.kubiks.app/v1/traces',
    headers: {
      'x-kubiks-key': import.meta.env.VITE_OTEL_EXPORTER_OTLP_HEADERS || '',
    },
  });

  // Add the span processor
  tracerProvider.addSpanProcessor(new BatchSpanProcessor(otlpExporter));

  // Register the tracer provider
  tracerProvider.register();

  // Register instrumentations for automatic tracing
  registerInstrumentations({
    instrumentations: [
      new FetchInstrumentation({
        requestHook: (span, request) => {
          span.setAttribute('http.request.body.size', request.body?.toString().length || 0);
        },
        responseHook: (span, response) => {
          span.setAttribute('http.response_content_length', response.headers?.get('content-length') || 0);
        },
      }),
      new XMLHttpRequestInstrumentation({
        requestHook: (span, request) => {
          span.setAttribute('http.request.body.size', request.body?.toString().length || 0);
        },
        responseHook: (span, response) => {
          span.setAttribute('http.response_content_length', response.headers?.get('content-length') || 0);
        },
      }),
    ],
  });

  console.log('OpenTelemetry initialized for Kubiks');
}
