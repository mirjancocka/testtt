// Generated from the live schema (Supabase), trimmed to what the app uses.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type T<Row, Insert> = { Row: Row; Insert: Insert; Update: Partial<Insert>; Relationships: [] };

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      anon_tries: T<{ count: number; day: string; key: string }, { count?: number; day: string; key: string }>;
      practice: T<
        { created_at: string; id: string; problem: Json; solve_id: string | null; subject: string | null; user_id: string },
        { created_at?: string; id?: string; problem: Json; solve_id?: string | null; subject?: string | null; user_id: string }
      >;
      profiles: T<
        { answers: Json; created_at: string; email: string | null; id: string; intended_plan: string | null; kwop_k: string | null; source: Json | null },
        { answers?: Json; created_at?: string; email?: string | null; id: string; intended_plan?: string | null; kwop_k?: string | null; source?: Json | null }
      >;
      solves: T<
        {
          created_at: string;
          device_id: string | null;
          id: string;
          image_path: string | null;
          result: Json | null;
          simpler: Json | null;
          subject: string | null;
          title: string | null;
          topic: string | null;
          user_id: string | null;
        },
        {
          created_at?: string;
          device_id?: string | null;
          id?: string;
          image_path?: string | null;
          result?: Json | null;
          simpler?: Json | null;
          subject?: string | null;
          title?: string | null;
          topic?: string | null;
          user_id?: string | null;
        }
      >;
      usage: T<{ count: number; kind: string; period: string; user_id: string }, { count?: number; kind: string; period: string; user_id: string }>;
    };
    Views: { [_ in never]: never };
    Functions: {
      bump_anon: { Args: { p_key: string; p_limit: number }; Returns: number };
      bump_usage: { Args: { p_kind: string; p_limit: number; p_period: string; p_user: string }; Returns: number };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
