import { z } from 'zod';

// =============================================
// DB Row schema - subscribers táblából
// =============================================
export const subscriberRowSchema = z.object({
  id: z.string().uuid().optional(),
  email: z.string().email().optional(),
  user_id: z.string().uuid().nullable().optional(),
  subscribed: z.boolean().nullable().transform(v => v ?? false),
  subscription_tier: z.string().nullable(),
  subscription_end: z.string().nullable(),
  stripe_customer_id: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});

export type SubscriberRow = z.infer<typeof subscriberRowSchema>;

// =============================================
// Edge function response schema - check-subscription
// =============================================
export const subscriptionStatusSchema = z.object({
  subscribed: z.boolean(),
  subscription_tier: z.string().nullable(),
  subscription_end: z.string().nullable(),
});

export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;

// =============================================
// Subscriber data (unified, minimal fields)
// =============================================
export const subscriberDataSchema = z.object({
  subscribed: z.boolean().nullable().transform(v => v ?? false),
  subscription_tier: z.string().nullable(),
  subscription_end: z.string().nullable(),
});

export type SubscriberData = z.infer<typeof subscriberDataSchema>;

// =============================================
// Realtime payload schema
// =============================================
export const subscriberPayloadSchema = z.object({
  eventType: z.enum(['INSERT', 'UPDATE', 'DELETE']),
  new: subscriberDataSchema.nullable(),
  old: subscriberDataSchema.nullable(),
});

export type SubscriberPayload = z.infer<typeof subscriberPayloadSchema>;

// =============================================
// Helper functions
// =============================================

/**
 * Parse edge function response (check-subscription)
 */
export function parseSubscriptionStatus(data: unknown): SubscriptionStatus | null {
  const result = subscriptionStatusSchema.safeParse(data);
  if (result.success) {
    return result.data;
  }
  console.warn('Invalid subscription status data:', result.error.issues);
  return null;
}

/**
 * Parse subscriber data from DB or realtime
 */
export function parseSubscriberData(data: unknown): SubscriberData | null {
  const result = subscriberDataSchema.safeParse(data);
  if (result.success) {
    return result.data;
  }
  console.warn('Invalid subscriber data:', result.error.issues);
  return null;
}

/**
 * Parse full subscriber row from DB
 */
export function parseSubscriberRow(data: unknown): SubscriberRow | null {
  const result = subscriberRowSchema.safeParse(data);
  if (result.success) {
    return result.data;
  }
  console.warn('Invalid subscriber row:', result.error.issues);
  return null;
}
