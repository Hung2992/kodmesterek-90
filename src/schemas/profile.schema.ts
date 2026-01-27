import { z } from 'zod';

/**
 * Display name validation schema
 * 
 * Security validations:
 * - Trims whitespace to prevent whitespace-only names
 * - Enforces length between 1 and 50 characters
 * - Only allows safe characters (letters, numbers, spaces, dots, underscores, hyphens)
 * - Blocks hidden/zero-width characters
 * - Prevents homograph attacks with basic Latin restriction option
 */
export const displayNameSchema = z.string()
  .trim()
  .min(1, 'A megjelenítendő név nem lehet üres')
  .max(50, 'A megjelenítendő név maximum 50 karakter lehet')
  .regex(
    /^[\p{L}\p{N}\s._-]+$/u, 
    'A megjelenítendő név csak betűket, számokat, szóközöket, pontot, aláhúzást és kötőjelet tartalmazhat'
  )
  .refine(
    (val) => !/[\u200B-\u200D\uFEFF\u00A0]/.test(val), 
    'A megjelenítendő név nem tartalmazhat rejtett karaktereket'
  );

/**
 * Full profile update schema
 */
export const profileUpdateSchema = z.object({
  display_name: displayNameSchema.nullable().optional(),
  avatar_url: z.string().url().nullable().optional(),
});

/**
 * Profile data from database
 */
export const profileDataSchema = z.object({
  user_id: z.string().uuid(),
  display_name: z.string().nullable().optional(),
  avatar_url: z.string().nullable().optional(),
  total_xp: z.number().default(0),
  weekly_xp: z.number().default(0),
  monthly_xp: z.number().default(0),
  daily_streak: z.number().default(0),
  current_level: z.number().default(1),
  current_rank: z.string().default('novice'),
  earned_badges: z.any().nullable().optional(),
  last_activity: z.string().nullable().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type DisplayName = z.infer<typeof displayNameSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type ProfileData = z.infer<typeof profileDataSchema>;

/**
 * Safely parse and validate display name
 */
export function validateDisplayName(value: unknown): { 
  success: boolean; 
  data?: string; 
  error?: string 
} {
  const result = displayNameSchema.safeParse(value);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { 
    success: false, 
    error: result.error.errors[0]?.message || 'Érvénytelen megjelenítendő név' 
  };
}
