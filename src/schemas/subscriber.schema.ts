import { z } from 'zod';

// Subscriber data schema for type-safe validation
export const subscriberSchema = z.object({
  subscribed: z.boolean().nullable().default(false),
  subscription_tier: z.string().nullable(),
  subscription_end: z.string().nullable(),
});

export type SubscriberData = z.infer<typeof subscriberSchema>;

// Realtime payload for subscribers table
export const subscriberPayloadSchema = z.object({
  eventType: z.enum(['INSERT', 'UPDATE', 'DELETE']),
  new: subscriberSchema.nullable(),
  old: subscriberSchema.nullable(),
});

export type SubscriberPayload = z.infer<typeof subscriberPayloadSchema>;

// Helper to safely parse subscriber data
export function parseSubscriberData(data: unknown): SubscriberData | null {
  const result = subscriberSchema.safeParse(data);
  if (result.success) {
    return result.data;
  }
  console.warn('Invalid subscriber data:', result.error.issues);
  return null;
}
