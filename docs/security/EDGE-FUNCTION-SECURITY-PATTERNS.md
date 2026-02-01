# 🔐 Edge Function Security Patterns

**Version:** 1.0.0  
**Last Updated:** 2026-02-01  
**Status:** Production-Ready

---

## 📋 Table of Contents

1. [Authentication & Authorization](#1-authentication--authorization)
2. [Rate Limiting](#2-rate-limiting)
3. [CORS Policy](#3-cors-policy)
4. [Input Validation](#4-input-validation)
5. [Error Handling](#5-error-handling)
6. [Webhook Security](#6-webhook-security)
7. [Secrets Management](#7-secrets-management)
8. [Logging Standards](#8-logging-standards)

---

## 1. Authentication & Authorization

### ✅ Standard Pattern: JWT Validation with getClaims()

```typescript
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // 1. Extract Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized", code: "MISSING_TOKEN" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Create Supabase client with user's auth context
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    // 3. Validate JWT and get claims
    const token = authHeader.replace("Bearer ", "");
    const { data, error } = await supabase.auth.getClaims(token);
    
    if (error || !data?.claims) {
      return new Response(
        JSON.stringify({ error: "Invalid token", code: "INVALID_TOKEN" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = data.claims.sub;
    const email = data.claims.email;

    // 4. Role-based authorization (optional)
    const { data: hasAdminRole } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin"
    });

    if (!hasAdminRole) {
      return new Response(
        JSON.stringify({ error: "Forbidden", code: "INSUFFICIENT_PERMISSIONS" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Continue with business logic...
    return new Response(
      JSON.stringify({ success: true, userId }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
```

### 📝 Config for JWT Validation

```toml
# supabase/config.toml
[functions.my-protected-function]
verify_jwt = false  # We handle JWT validation in code
```

---

## 2. Rate Limiting

### ✅ IP + User-based Rate Limiting Pattern

```typescript
interface RateLimitEntry {
  count: number;
  windowStart: number;
}

// In-memory rate limit store (reset on function cold start)
const rateLimitStore = new Map<string, RateLimitEntry>();

const RATE_LIMIT_CONFIG = {
  windowMs: 60_000,        // 1 minute window
  maxRequests: 10,         // 10 requests per window
  skipSuccessfulRequests: false,
};

function getRateLimitKey(req: Request, userId?: string): string {
  // Prefer user ID, fallback to IP
  if (userId) return `user:${userId}`;
  
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return `ip:${ip}`;
}

function checkRateLimit(key: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  
  if (!entry || now - entry.windowStart > RATE_LIMIT_CONFIG.windowMs) {
    // New window
    rateLimitStore.set(key, { count: 1, windowStart: now });
    return { 
      allowed: true, 
      remaining: RATE_LIMIT_CONFIG.maxRequests - 1,
      resetIn: RATE_LIMIT_CONFIG.windowMs 
    };
  }
  
  if (entry.count >= RATE_LIMIT_CONFIG.maxRequests) {
    const resetIn = RATE_LIMIT_CONFIG.windowMs - (now - entry.windowStart);
    return { allowed: false, remaining: 0, resetIn };
  }
  
  entry.count++;
  return { 
    allowed: true, 
    remaining: RATE_LIMIT_CONFIG.maxRequests - entry.count,
    resetIn: RATE_LIMIT_CONFIG.windowMs - (now - entry.windowStart)
  };
}

// Usage in handler
const rateLimitKey = getRateLimitKey(req, userId);
const { allowed, remaining, resetIn } = checkRateLimit(rateLimitKey);

if (!allowed) {
  return new Response(
    JSON.stringify({ 
      error: "Too many requests", 
      code: "RATE_LIMIT_EXCEEDED",
      retryAfter: Math.ceil(resetIn / 1000)
    }),
    { 
      status: 429, 
      headers: { 
        ...corsHeaders, 
        "Content-Type": "application/json",
        "Retry-After": String(Math.ceil(resetIn / 1000)),
        "X-RateLimit-Remaining": String(remaining),
        "X-RateLimit-Reset": String(Math.ceil(resetIn / 1000))
      } 
    }
  );
}
```

### ✅ Persistent Rate Limiting (via Supabase)

```typescript
async function checkPersistentRateLimit(
  supabase: SupabaseClient,
  userId: string,
  action: string,
  maxRequests: number = 10,
  windowSeconds: number = 60
): Promise<{ allowed: boolean; remaining: number }> {
  const windowStart = new Date(Date.now() - windowSeconds * 1000).toISOString();
  
  // Count recent requests
  const { count, error } = await supabase
    .from("rate_limit_log")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("action", action)
    .gte("created_at", windowStart);
  
  if (error) {
    console.error("Rate limit check failed:", error);
    return { allowed: true, remaining: maxRequests }; // Fail open
  }
  
  const currentCount = count || 0;
  
  if (currentCount >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }
  
  // Log this request
  await supabase.from("rate_limit_log").insert({
    user_id: userId,
    action,
    created_at: new Date().toISOString()
  });
  
  return { allowed: true, remaining: maxRequests - currentCount - 1 };
}
```

---

## 3. CORS Policy

### ✅ Standard CORS Headers

```typescript
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",  // Or specific domains
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Max-Age": "86400",  // 24 hours
};

// ALWAYS handle OPTIONS preflight
if (req.method === "OPTIONS") {
  return new Response("ok", { headers: corsHeaders });
}
```

### ✅ Restricted CORS (Production)

```typescript
const ALLOWED_ORIGINS = [
  "https://yourapp.com",
  "https://www.yourapp.com",
  "https://preview--yourapp.lovable.app"
];

function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Max-Age": "86400",
    };
  }
  
  // Fallback for non-browser requests or unknown origins
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
}
```

---

## 4. Input Validation

### ✅ Schema Validation with Zod-like Pattern

```typescript
interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: string[];
}

function validateCheckoutRequest(input: unknown): ValidationResult<{
  priceId: string;
  planName?: string;
}> {
  const errors: string[] = [];
  
  if (!input || typeof input !== "object") {
    return { success: false, errors: ["Invalid request body"] };
  }
  
  const body = input as Record<string, unknown>;
  
  // Required: priceId
  if (!body.priceId || typeof body.priceId !== "string") {
    errors.push("priceId is required and must be a string");
  } else if (body.priceId.length > 100) {
    errors.push("priceId is too long (max 100 characters)");
  } else if (!/^price_[a-zA-Z0-9]+$/.test(body.priceId)) {
    errors.push("priceId has invalid format");
  }
  
  // Optional: planName
  if (body.planName !== undefined) {
    if (typeof body.planName !== "string") {
      errors.push("planName must be a string");
    } else if (body.planName.length > 50) {
      errors.push("planName is too long (max 50 characters)");
    }
  }
  
  if (errors.length > 0) {
    return { success: false, errors };
  }
  
  return {
    success: true,
    data: {
      priceId: body.priceId as string,
      planName: body.planName as string | undefined
    }
  };
}

// Usage
let requestBody: unknown;
try {
  requestBody = await req.json();
} catch {
  return new Response(
    JSON.stringify({ error: "Invalid JSON body" }),
    { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

const validation = validateCheckoutRequest(requestBody);
if (!validation.success) {
  return new Response(
    JSON.stringify({ error: "Validation failed", details: validation.errors }),
    { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

const { priceId, planName } = validation.data!;
```

### ✅ SQL Injection Prevention

```typescript
// ❌ NEVER DO THIS
// const { data } = await supabase.rpc("execute_sql", { query: `SELECT * FROM ${tableName}` });

// ✅ ALWAYS use parameterized queries via Supabase client
const { data, error } = await supabase
  .from("users")
  .select("id, email, created_at")
  .eq("id", userId)  // Parameterized automatically
  .single();
```

---

## 5. Error Handling

### ✅ Standardized Error Response Pattern

```typescript
interface ErrorResponse {
  error: string;
  code: string;
  details?: unknown;
  requestId?: string;
}

enum ErrorCode {
  VALIDATION_ERROR = "VALIDATION_ERROR",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  NOT_FOUND = "NOT_FOUND",
  RATE_LIMIT = "RATE_LIMIT",
  INTERNAL_ERROR = "INTERNAL_ERROR",
  EXTERNAL_SERVICE_ERROR = "EXTERNAL_SERVICE_ERROR",
}

function createErrorResponse(
  status: number,
  code: ErrorCode,
  message: string,
  details?: unknown
): Response {
  const requestId = crypto.randomUUID();
  
  // Log for debugging (never expose internal details to client)
  console.error(`[${requestId}] ${code}: ${message}`, details);
  
  const response: ErrorResponse = {
    error: message,
    code,
    requestId,
  };
  
  // Only include safe details
  if (status === 400 && details) {
    response.details = details;
  }
  
  return new Response(JSON.stringify(response), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

// Usage examples
return createErrorResponse(400, ErrorCode.VALIDATION_ERROR, "Invalid email format", { field: "email" });
return createErrorResponse(401, ErrorCode.UNAUTHORIZED, "Authentication required");
return createErrorResponse(403, ErrorCode.FORBIDDEN, "Insufficient permissions");
return createErrorResponse(429, ErrorCode.RATE_LIMIT, "Too many requests");
return createErrorResponse(500, ErrorCode.INTERNAL_ERROR, "An unexpected error occurred");
```

### ✅ Try-Catch Wrapper Pattern

```typescript
async function handleRequest(req: Request): Promise<Response> {
  // Business logic here
  throw new Error("Something went wrong");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    return await handleRequest(req);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    
    // Don't expose internal error messages in production
    const isProduction = Deno.env.get("ENVIRONMENT") === "production";
    const safeMessage = isProduction ? "An unexpected error occurred" : message;
    
    console.error("[EDGE-FUNCTION-ERROR]", error);
    
    return new Response(
      JSON.stringify({ error: safeMessage, code: "INTERNAL_ERROR" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
```

---

## 6. Webhook Security

### ✅ Stripe Webhook Pattern (Reference: stripe-webhook)

```typescript
// 1. Validate webhook signature
const body = await req.text();
const signature = req.headers.get("stripe-signature");

if (!signature) {
  return new Response("Missing signature", { status: 400 });
}

let event: Stripe.Event;
try {
  event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
} catch (err) {
  console.error("Webhook signature verification failed:", err);
  return new Response("Invalid signature", { status: 400 });
}

// 2. Prevent replay attacks
const { data: existingEvent } = await supabase
  .from("processed_webhook_events")
  .select("id")
  .eq("id", event.id)
  .maybeSingle();

if (existingEvent) {
  console.log("Duplicate event blocked:", event.id);
  return new Response(JSON.stringify({ received: true, duplicate: true }), { status: 200 });
}

// 3. Mark as processing (idempotency key)
await supabase.from("processed_webhook_events").insert({ 
  id: event.id, 
  type: event.type,
  payload_hash: await hashPayload(body)
});

// 4. Process event...
```

---

## 7. Secrets Management

### ✅ Required Environment Variables Check

```typescript
function validateEnvironment(): void {
  const required = [
    "SUPABASE_URL",
    "SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "STRIPE_SECRET_KEY",
  ];
  
  const missing = required.filter(key => !Deno.env.get(key));
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}

// Call at function start
validateEnvironment();
```

### ⚠️ Never Do

```typescript
// ❌ Never log secrets
console.log("API Key:", Deno.env.get("STRIPE_SECRET_KEY"));

// ❌ Never include secrets in responses
return new Response(JSON.stringify({ apiKey: Deno.env.get("API_KEY") }));

// ❌ Never hardcode secrets
const apiKey = "sk_live_xxxxxxxxxxxx";
```

---

## 8. Logging Standards

### ✅ Structured Logging Pattern

```typescript
interface LogEntry {
  timestamp: string;
  level: "DEBUG" | "INFO" | "WARN" | "ERROR";
  function: string;
  step: string;
  requestId?: string;
  userId?: string;
  details?: Record<string, unknown>;
}

function createLogger(functionName: string, requestId?: string) {
  return {
    debug: (step: string, details?: Record<string, unknown>) => 
      log("DEBUG", functionName, step, requestId, details),
    info: (step: string, details?: Record<string, unknown>) => 
      log("INFO", functionName, step, requestId, details),
    warn: (step: string, details?: Record<string, unknown>) => 
      log("WARN", functionName, step, requestId, details),
    error: (step: string, details?: Record<string, unknown>) => 
      log("ERROR", functionName, step, requestId, details),
  };
}

function log(
  level: LogEntry["level"],
  functionName: string,
  step: string,
  requestId?: string,
  details?: Record<string, unknown>
) {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    function: functionName,
    step,
    requestId,
    details,
  };
  
  // Sanitize sensitive data
  if (entry.details) {
    const sanitized = { ...entry.details };
    const sensitiveKeys = ["password", "token", "secret", "apiKey", "authorization"];
    for (const key of sensitiveKeys) {
      if (key in sanitized) {
        sanitized[key] = "[REDACTED]";
      }
    }
    entry.details = sanitized;
  }
  
  console.log(JSON.stringify(entry));
}

// Usage
const logger = createLogger("create-checkout-session", crypto.randomUUID());
logger.info("Request received", { method: req.method });
logger.info("User authenticated", { userId, email });
logger.error("Stripe API failed", { error: error.message });
```

---

## 📋 Security Checklist

Before deploying any edge function, verify:

- [ ] JWT validation implemented with `getClaims()`
- [ ] Rate limiting in place (IP + user-based)
- [ ] CORS headers properly configured
- [ ] Input validation for all request parameters
- [ ] Error responses don't leak internal details
- [ ] Webhook signatures verified (if applicable)
- [ ] Environment variables validated on startup
- [ ] Sensitive data redacted from logs
- [ ] No SQL injection vulnerabilities
- [ ] Service role key used only when necessary

---

## 🔗 References

- [Supabase Edge Functions Guide](https://supabase.com/docs/guides/functions)
- [OWASP API Security Top 10](https://owasp.org/API-Security/)
- [Deno Security Best Practices](https://deno.land/manual/basics/permissions)
