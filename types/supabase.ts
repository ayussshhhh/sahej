export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      folder_links: {
        Row: {
          folder_id: string
          link_id: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          folder_id: string
          link_id: string
          owner_id: string
        }
        Update: {
          folder_id?: string
          link_id?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "folder_links_owner_id_folder_id_fkey"
            columns: ["owner_id", "folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["owner_id", "id"]
          },
          {
            foreignKeyName: "folder_links_owner_id_link_id_fkey"
            columns: ["owner_id", "link_id"]
            isOneToOne: false
            referencedRelation: "links"
            referencedColumns: ["owner_id", "id"]
          },
        ]
      }
      folder_notes: {
        Row: {
          folder_id: string
          note_id: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          folder_id: string
          note_id: string
          owner_id: string
        }
        Update: {
          folder_id?: string
          note_id?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "folder_notes_owner_id_folder_id_fkey"
            columns: ["owner_id", "folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["owner_id", "id"]
          },
          {
            foreignKeyName: "folder_notes_owner_id_note_id_fkey"
            columns: ["owner_id", "note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["owner_id", "id"]
          },
        ]
      }
      folders: {
        Row: {
          created_at: string
          icon: string
          id: string
          name: string
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string
          id?: string
          name: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          icon?: string
          id?: string
          name?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      link_previews: {
        Row: {
          description: string | null
          fetched_at: string
          image_data: string | null
          link_id: string
          owner_id: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          fetched_at?: string
          image_data?: string | null
          link_id: string
          owner_id: string
          title?: string | null
        }
        Update: {
          description?: string | null
          fetched_at?: string
          image_data?: string | null
          link_id?: string
          owner_id?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "link_previews_owner_id_link_id_fkey"
            columns: ["owner_id", "link_id"]
            isOneToOne: true
            referencedRelation: "links"
            referencedColumns: ["owner_id", "id"]
          },
        ]
      }
      link_tags: {
        Row: {
          link_id: string
          owner_id: string
          state: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          link_id: string
          owner_id: string
          state: string
          tag_id: string
        }
        Update: {
          link_id?: string
          owner_id?: string
          state?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "link_tags_owner_id_link_id_fkey"
            columns: ["owner_id", "link_id"]
            isOneToOne: false
            referencedRelation: "links"
            referencedColumns: ["owner_id", "id"]
          },
          {
            foreignKeyName: "link_tags_owner_id_tag_id_fkey"
            columns: ["owner_id", "tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["owner_id", "id"]
          },
        ]
      }
      links: {
        Row: {
          captured_at: string
          category_id: string | null
          id: string
          owner_id: string
          platform: string | null
          title: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          category_id?: string | null
          id?: string
          owner_id: string
          platform?: never
          title?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          captured_at?: string
          category_id?: string | null
          id?: string
          owner_id?: string
          platform?: never
          title?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "links_owner_id_category_id_fkey"
            columns: ["owner_id", "category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["owner_id", "id"]
          },
        ]
      }
      notes: {
        Row: {
          body: string
          created_at: string
          id: string
          owner_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          owner_id: string
          title?: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          grant_state: string
          operation: string
          owner_id: string
          scope: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          grant_state: string
          operation: string
          owner_id: string
          scope: string
          updated_at?: string
        }
        Update: {
          grant_state?: string
          operation?: string
          owner_id?: string
          scope?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          display_name: string
          owner_id: string
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          display_name?: string
          owner_id: string
          updated_at?: string
          username?: string
        }
        Update: {
          display_name?: string
          owner_id?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      tags: {
        Row: {
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      link_platform: { Args: { input: string }; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
