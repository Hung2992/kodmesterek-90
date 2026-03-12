/**
 * Real User Monitoring (RUM) — Lightweight beacon
 * Collects Navigation Timing, connection info, and sends to Supabase.
 */

import { supabase } from '@/integrations/supabase/client';

interface RumPayload {
  session_id: string;
  user_agent: string;
  connection_type: string | null;
  page_url: string;
  ttfb_ms: number | null;
  fcp_ms: number | null;
  lcp_ms: number | null;
  cls: number | null;
  dns_ms: number | null;
  tcp_ms: number | null;
  tls_ms: number | null;
  request_ms: number | null;
  response_ms: number | null;
  dom_interactive_ms: number | null;
  dom_complete_ms: number | null;
  total_latency_ms: number | null;
  cache_hit: boolean;
  edge_location: string | null;
}

function getSessionId(): string {
  let id = sessionStorage.getItem('rum_session_id');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('rum_session_id', id);
  }
  return id;
}

function getConnectionType(): string | null {
  const nav = navigator as any;
  return nav.connection?.effectiveType || nav.connection?.type || null;
}

function getNavigationTiming() {
  const entries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (!entries.length) return null;
  const nav = entries[0];
  return {
    dns_ms: Math.round(nav.domainLookupEnd - nav.domainLookupStart),
    tcp_ms: Math.round(nav.connectEnd - nav.connectStart),
    tls_ms: nav.secureConnectionStart > 0
      ? Math.round(nav.connectEnd - nav.secureConnectionStart)
      : 0,
    ttfb_ms: Math.round(nav.responseStart - nav.requestStart),
    request_ms: Math.round(nav.responseStart - nav.requestStart),
    response_ms: Math.round(nav.responseEnd - nav.responseStart),
    dom_interactive_ms: Math.round(nav.domInteractive - nav.fetchStart),
    dom_complete_ms: Math.round(nav.domComplete - nav.fetchStart),
    total_latency_ms: Math.round(nav.loadEventEnd - nav.fetchStart),
    cache_hit: nav.transferSize === 0 && nav.decodedBodySize > 0,
  };
}

function getEdgeLocation(): string | null {
  // Cloudflare adds cf-ray header; we can try to detect from performance entries
  // For now return null — the edge function can enrich this via cf headers
  return null;
}

function getPaintTiming() {
  const entries = performance.getEntriesByType('paint');
  const fcp = entries.find(e => e.name === 'first-contentful-paint');
  return {
    fcp_ms: fcp ? Math.round(fcp.startTime) : null,
  };
}

let lcpValue: number | null = null;
let clsValue: number | null = null;
let sent = false;

function observeWebVitals() {
  // LCP
  if ('PerformanceObserver' in window) {
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length) {
          lcpValue = Math.round(entries[entries.length - 1].startTime);
        }
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch { /* not supported */ }

    // CLS
    try {
      let clsSum = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsSum += (entry as any).value;
          }
        }
        clsValue = Math.round(clsSum * 1000) / 1000;
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });
    } catch { /* not supported */ }
  }
}

async function sendBeacon() {
  if (sent) return;
  sent = true;

  const timing = getNavigationTiming();
  const paint = getPaintTiming();

  const payload: RumPayload = {
    session_id: getSessionId(),
    user_agent: navigator.userAgent,
    connection_type: getConnectionType(),
    page_url: window.location.pathname,
    ttfb_ms: timing?.ttfb_ms ?? null,
    fcp_ms: paint.fcp_ms,
    lcp_ms: lcpValue,
    cls: clsValue,
    dns_ms: timing?.dns_ms ?? null,
    tcp_ms: timing?.tcp_ms ?? null,
    tls_ms: timing?.tls_ms ?? null,
    request_ms: timing?.request_ms ?? null,
    response_ms: timing?.response_ms ?? null,
    dom_interactive_ms: timing?.dom_interactive_ms ?? null,
    dom_complete_ms: timing?.dom_complete_ms ?? null,
    total_latency_ms: timing?.total_latency_ms ?? null,
    cache_hit: timing?.cache_hit ?? false,
    edge_location: getEdgeLocation(),
  };

  try {
    await supabase.from('rum_metrics').insert(payload as any);
  } catch (e) {
    console.warn('[RUM] Failed to send beacon:', e);
  }
}

/**
 * Initialize RUM collection. Call once in app entry.
 * Sends a single beacon after page load completes.
 */
export function initRUM() {
  if (typeof window === 'undefined') return;

  observeWebVitals();

  // Send after load + small delay to capture LCP/CLS
  if (document.readyState === 'complete') {
    setTimeout(sendBeacon, 3000);
  } else {
    window.addEventListener('load', () => {
      setTimeout(sendBeacon, 3000);
    });
  }

  // Also send on page hide (SPA navigation / tab close)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      sendBeacon();
    }
  });
}
