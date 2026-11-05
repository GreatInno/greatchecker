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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      contact_enquiries: {
        Row: {
          category: string
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          subject: string | null
        }
        Insert: {
          category: string
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          subject?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      credits: {
        Row: {
          ai_credits: number
          ai_used: number
          combined_credits: number
          combined_used: number
          expires_at: string | null
          max_words: number
          period_start: string
          similarity_credits: number
          similarity_used: number
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_credits?: number
          ai_used?: number
          combined_credits?: number
          combined_used?: number
          expires_at?: string | null
          max_words?: number
          period_start?: string
          similarity_credits?: number
          similarity_used?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_credits?: number
          ai_used?: number
          combined_credits?: number
          combined_used?: number
          expires_at?: string | null
          max_words?: number
          period_start?: string
          similarity_credits?: number
          similarity_used?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      institution_enquiries: {
        Row: {
          contact_person: string
          created_at: string
          department: string | null
          email: string
          expected_submissions: string | null
          id: string
          institution_name: string
          institution_type: string
          phone: string | null
          requirements: string | null
          services: string[]
          status: string
          user_count: string | null
        }
        Insert: {
          contact_person: string
          created_at?: string
          department?: string | null
          email: string
          expected_submissions?: string | null
          id?: string
          institution_name: string
          institution_type: string
          phone?: string | null
          requirements?: string | null
          services?: string[]
          status?: string
          user_count?: string | null
        }
        Update: {
          contact_person?: string
          created_at?: string
          department?: string | null
          email?: string
          expected_submissions?: string | null
          id?: string
          institution_name?: string
          institution_type?: string
          phone?: string | null
          requirements?: string | null
          services?: string[]
          status?: string
          user_count?: string | null
        }
        Relationships: []
      }
      institutions: {
        Row: {
          admin_user_id: string | null
          ai_credits_purchased: number
          ai_credits_used: number
          contract_note: string | null
          created_at: string
          id: string
          name: string
          plan: string
          renewal_date: string | null
          similarity_credits_purchased: number
          similarity_credits_used: number
          type: string | null
        }
        Insert: {
          admin_user_id?: string | null
          ai_credits_purchased?: number
          ai_credits_used?: number
          contract_note?: string | null
          created_at?: string
          id?: string
          name: string
          plan?: string
          renewal_date?: string | null
          similarity_credits_purchased?: number
          similarity_credits_used?: number
          type?: string | null
        }
        Update: {
          admin_user_id?: string | null
          ai_credits_purchased?: number
          ai_credits_used?: number
          contract_note?: string | null
          created_at?: string
          id?: string
          name?: string
          plan?: string
          renewal_date?: string | null
          similarity_credits_purchased?: number
          similarity_credits_used?: number
          type?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          data_consent_at: string | null
          data_consent_version: string | null
          date_of_birth: string | null
          email: string | null
          full_name: string | null
          guardian_email: string | null
          id: string
          institution_id: string | null
          phone: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_consent_at?: string | null
          data_consent_version?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string | null
          guardian_email?: string | null
          id: string
          institution_id?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_consent_at?: string | null
          data_consent_version?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string | null
          guardian_email?: string | null
          id?: string
          institution_id?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_institution_fk"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      scans: {
        Row: {
          ai_score: number | null
          content: string
          created_at: string
          id: string
          institution_id: string | null
          kind: Database["public"]["Enums"]["check_kind"]
          plagiarism_score: number | null
          result: Json
          status: Database["public"]["Enums"]["scan_status"]
          title: string
          user_id: string
          word_count: number
        }
        Insert: {
          ai_score?: number | null
          content: string
          created_at?: string
          id?: string
          institution_id?: string | null
          kind: Database["public"]["Enums"]["check_kind"]
          plagiarism_score?: number | null
          result: Json
          status?: Database["public"]["Enums"]["scan_status"]
          title: string
          user_id: string
          word_count?: number
        }
        Update: {
          ai_score?: number | null
          content?: string
          created_at?: string
          id?: string
          institution_id?: string | null
          kind?: Database["public"]["Enums"]["check_kind"]
          plagiarism_score?: number | null
          result?: Json
          status?: Database["public"]["Enums"]["scan_status"]
          title?: string
          user_id?: string
          word_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "scans_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      sharing_group_members: {
        Row: {
          created_at: string
          email: string
          group_id: string
          id: string
          status: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          group_id: string
          id?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          group_id?: string
          id?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sharing_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "sharing_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      sharing_groups: {
        Row: {
          ai_credits: number
          ai_used: number
          category: string
          combined_credits: number
          combined_used: number
          created_at: string
          id: string
          name: string
          owner_user_id: string
          period_start: string
          plagiarism_credits: number
          plagiarism_used: number
          plan_id: string
          seats: number
          status: string
        }
        Insert: {
          ai_credits?: number
          ai_used?: number
          category: string
          combined_credits?: number
          combined_used?: number
          created_at?: string
          id?: string
          name?: string
          owner_user_id: string
          period_start?: string
          plagiarism_credits?: number
          plagiarism_used?: number
          plan_id: string
          seats?: number
          status?: string
        }
        Update: {
          ai_credits?: number
          ai_used?: number
          category?: string
          combined_credits?: number
          combined_used?: number
          created_at?: string
          id?: string
          name?: string
          owner_user_id?: string
          period_start?: string
          plagiarism_credits?: number
          plagiarism_used?: number
          plan_id?: string
          seats?: number
          status?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billing: string
          category: string
          current_period_start: string
          payment_status: string
          plan: string
          plan_id: string
          price_ngn: number
          renewal_date: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          billing?: string
          category?: string
          current_period_start?: string
          payment_status?: string
          plan?: string
          plan_id?: string
          price_ngn?: number
          renewal_date?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          billing?: string
          category?: string
          current_period_start?: string
          payment_status?: string
          plan?: string
          plan_id?: string
          price_ngn?: number
          renewal_date?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      platform_stats: {
        Args: never
        Returns: {
          documents: number
          institutions: number
          reports: number
          users: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "institution_admin" | "user"
      check_kind: "similarity" | "ai" | "combined"
      scan_status: "processing" | "completed" | "failed"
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
    Enums: {
      app_role: ["admin", "institution_admin", "user"],
      check_kind: ["similarity", "ai", "combined"],
      scan_status: ["processing", "completed", "failed"],
    },
  },
} as const
