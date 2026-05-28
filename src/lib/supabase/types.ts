export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      shops: {
        Row: {
          id: string;
          osm_type: string;
          osm_id: number;
          name: string;
          category: string;
          cuisine: string[];
          latitude: number;
          longitude: number;
          address: string | null;
          phone: string | null;
          website: string | null;
          opening_hours: string | null;
          source: string;
          source_tags: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          osm_type: string;
          osm_id: number;
          name: string;
          category: string;
          cuisine?: string[];
          latitude: number;
          longitude: number;
          address?: string | null;
          phone?: string | null;
          website?: string | null;
          opening_hours?: string | null;
          source?: string;
          source_tags?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["shops"]["Insert"]>;
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          shop_id: string;
          rating: number;
          nickname: string | null;
          text: string;
          visit_date: string | null;
          recommended_dishes: string | null;
          status: "pending" | "approved" | "rejected";
          ip_hash: string | null;
          moderated_at: string | null;
          moderated_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          shop_id: string;
          rating: number;
          nickname?: string | null;
          text: string;
          visit_date?: string | null;
          recommended_dishes?: string | null;
          status?: "pending" | "approved" | "rejected";
          ip_hash?: string | null;
          moderated_at?: string | null;
          moderated_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Insert"]>;
        Relationships: [];
      };
      import_runs: {
        Row: {
          id: string;
          bbox: string;
          imported_count: number;
          skipped_count: number;
          errors: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          bbox: string;
          imported_count?: number;
          skipped_count?: number;
          errors?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["import_runs"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
