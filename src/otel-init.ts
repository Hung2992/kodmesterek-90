import { ZoneContextManager } from '@opentelemetry/context-zone';
import { CompositePropagator, W3CTraceContextPropagator, W3CBaggagePropagator } from '@opentelemetry/core';
import { WebTracerProvider, ConsoleSpanExporter, SimpleSpanProcessor, BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import { XMLHttpRequestInstrumentation } from '@opentelemetry/instrumentation-xml-http-request';

// Initialize OpenTelemetry for browser/web applications
export function initializeOpenTelemetry() {
  const serviceName = process.env.VITE_OTEL_SERVICE_NAME || 'kodmesterek';
  
  // Create a resource to identify the service
  const resource = Resource.default().merge(
    new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
    }),
  );

  // Create the trace provider
  const tracerProvider = new WebTracerProvider({ resource });

  // Set up context manager
  tracerProvider.addSpanProcessor(new SimpleSpanProcessor(new ConsoleSpanExporter()));

  // Configure OTLP exporter for Kubiks
  const otlpExporter = new OTLPTraceExporter({
    url: process.env.VITE_OTEL_EXPORTER_OTLP_ENDPOINT || 'https://ingest.kubiks.app/v1/traces',
    headers: {
      'x-kubiks-key': process.env.VITE_OTEL_EXPORTER_OTLP_HEADERS || '',
    },
  });

  // Use batch processor for production to avoid overwhelming the endpoint
  tracerProvider.addSpanProcessor(new BatchSpanProcessor(otlpExporter));

  // Register the tracer provider
  tracerProvider.register({
    contextManager: new ZoneContextManager(),
    propagator: new CompositePropagator({
      propagators: [new W3CTraceContextPropagator(), new W3CBaggagePropagator()],
    }),
  });

  // Register instrumentations
  registerInstrumentations({
    instrumentations: [
      new FetchInstrumentation({
        requestHook: (span, request) => {
          // You can add custom attributes here
          span.setAttribute('http.url', request.url);
        },
        responseHook: (span, response) => {
          // You can add custom attributes here
          span.setAttribute('http.status_code', response.status);
        },
      }),
      new XMLHttpRequestInstrumentation({
        requestHook: (span, request) => {
          span.setAttribute('http.url', request.url);
        },
        responseHook: (span, response) => {
          span.setAttribute('http.status_code', response.status);
        },
      }),
    ],
  });

  console.log('OpenTelemetry initialized for', serviceName);
}
