import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { z } from 'zod';

// Safe parse helper with error handling
function safeParse<T>(
  schema: z.ZodType<T>,
  data: unknown,
  context: string
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`❌ Validation failed in ${context}:`, result.error);
    toast({
      title: "Data validation error",
      description: `Invalid data received from server in ${context}`,
      variant: "destructive",
    });
    throw new Error(`Validation failed in ${context}: ${result.error.message}`);
  }
  return result.data;
}

// Error handling utility
function handleSupabaseError(error: any, operation: string) {
  console.error(`Supabase error during ${operation}:`, error);
  toast({
    title: "Operation failed",
    description: `Failed to ${operation}: ${error.message}`,
    variant: "destructive",
  });
  throw error;
}

// DRY wrapper for Supabase queries with automatic Zod validation
export class SupabaseQueryWrapper {
  // SELECT queries with validation
  static async select<T>(
    table: string,
    schema: z.ZodType<T[]>,
    context: string,
    queryBuilder?: (query: any) => any
  ): Promise<T[]> {
    try {
      let query = supabase.from(table as any).select('*');
      
      if (queryBuilder) {
        query = queryBuilder(query);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      return safeParse(schema, data || [], context);
    } catch (error) {
      handleSupabaseError(error, `select from ${table}`);
      return [];
    }
  }

  // SELECT single record with validation
  static async selectSingle<T>(
    table: string,
    schema: z.ZodType<T>,
    context: string,
    queryBuilder: (query: any) => any
  ): Promise<T | null> {
    try {
      let query = supabase.from(table as any).select('*');
      query = queryBuilder(query);
      
      const { data, error } = await query.single();
      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      
      return safeParse(schema, data, context);
    } catch (error) {
      handleSupabaseError(error, `select single from ${table}`);
      return null;
    }
  }

  // INSERT with validation
  static async insert<TInput, TOutput>(
    table: string,
    inputSchema: z.ZodType<TInput>,
    outputSchema: z.ZodType<TOutput>,
    input: unknown,
    context: string,
    onSuccess?: (data: TOutput) => void
  ): Promise<TOutput> {
    try {
      const validInput = safeParse(inputSchema, input, `${context} input`);
      
      const { data, error } = await supabase
        .from(table as any)
        .insert(validInput)
        .select()
        .single();

      if (error) throw error;
      
      const result = safeParse(outputSchema, data, `${context} response`);
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (error) {
      handleSupabaseError(error, `insert into ${table}`);
      throw error;
    }
  }

  // UPDATE with validation
  static async update<TInput, TOutput>(
    table: string,
    inputSchema: z.ZodType<TInput>,
    outputSchema: z.ZodType<TOutput>,
    input: unknown,
    context: string,
    whereClause: (query: any) => any,
    onSuccess?: (data: TOutput) => void
  ): Promise<TOutput> {
    try {
      const validInput = safeParse(inputSchema, input, `${context} input`);
      
      let query = supabase.from(table as any).update(validInput);
      query = whereClause(query);
      
      const { data, error } = await query.select().single();
      if (error) throw error;
      
      const result = safeParse(outputSchema, data, `${context} response`);
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (error) {
      handleSupabaseError(error, `update ${table}`);
      throw error;
    }
  }

  // Custom query with validation
  static async customQuery<T>(
    schema: z.ZodType<T>,
    context: string,
    queryFn: () => Promise<{ data: any; error: any }>
  ): Promise<T | null> {
    try {
      const { data, error } = await queryFn();
      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      
      return safeParse(schema, data, context);
    } catch (error) {
      handleSupabaseError(error, context);
      return null;
    }
  }
}