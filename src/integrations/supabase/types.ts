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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      contact_submissions: {
        Row: {
          created_at: number
          email: string
          id: number
          message: string
          name: string
        }
        Insert: {
          created_at?: number
          email: string
          id?: number
          message: string
          name: string
        }
        Update: {
          created_at?: number
          email?: string
          id?: number
          message?: string
          name?: string
        }
        Relationships: []
      }
      emulation_log: {
        Row: {
          dev_user_id: number
          ended_at: number | null
          id: number
          ip_address: string | null
          started_at: number
          tenant_id: number
        }
        Insert: {
          dev_user_id: number
          ended_at?: number | null
          id?: number
          ip_address?: string | null
          started_at?: number
          tenant_id: number
        }
        Update: {
          dev_user_id?: number
          ended_at?: number | null
          id?: number
          ip_address?: string | null
          started_at?: number
          tenant_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "emulation_log_dev_user_id_fkey"
            columns: ["dev_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emulation_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          answers: string
          budget_tier: string | null
          color_pref: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: number
          csr_assessed_at: number | null
          csr_followup_note: string | null
          csr_invoice_number: string | null
          csr_name: string | null
          csr_no_sale_reason: string | null
          csr_notes: string | null
          csr_outcome: string | null
          csr_purchase_amount: number | null
          csr_purchase_type: string | null
          csr_skills: string | null
          csr_user_id: number | null
          deleted_at: number | null
          deleted_by: number | null
          face_shape: string | null
          frame_style: string | null
          id: string
          is_new_patient: number
          lens_flags: string | null
          purchase_readiness: number | null
          tenant_id: number
          timestamp: number
          updated_at: number
          urgency: string | null
          usage_env: string | null
        }
        Insert: {
          answers?: string
          budget_tier?: string | null
          color_pref?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: number
          csr_assessed_at?: number | null
          csr_followup_note?: string | null
          csr_invoice_number?: string | null
          csr_name?: string | null
          csr_no_sale_reason?: string | null
          csr_notes?: string | null
          csr_outcome?: string | null
          csr_purchase_amount?: number | null
          csr_purchase_type?: string | null
          csr_skills?: string | null
          csr_user_id?: number | null
          deleted_at?: number | null
          deleted_by?: number | null
          face_shape?: string | null
          frame_style?: string | null
          id: string
          is_new_patient?: number
          lens_flags?: string | null
          purchase_readiness?: number | null
          tenant_id: number
          timestamp: number
          updated_at?: number
          urgency?: string | null
          usage_env?: string | null
        }
        Update: {
          answers?: string
          budget_tier?: string | null
          color_pref?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: number
          csr_assessed_at?: number | null
          csr_followup_note?: string | null
          csr_invoice_number?: string | null
          csr_name?: string | null
          csr_no_sale_reason?: string | null
          csr_notes?: string | null
          csr_outcome?: string | null
          csr_purchase_amount?: number | null
          csr_purchase_type?: string | null
          csr_skills?: string | null
          csr_user_id?: number | null
          deleted_at?: number | null
          deleted_by?: number | null
          face_shape?: string | null
          frame_style?: string | null
          id?: string
          is_new_patient?: number
          lens_flags?: string | null
          purchase_readiness?: number | null
          tenant_id?: number
          timestamp?: number
          updated_at?: number
          urgency?: string | null
          usage_env?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sessions_csr_user_id_fkey"
            columns: ["csr_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_deleted_by_fkey"
            columns: ["deleted_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          accent_color: string | null
          account_code: string
          address: string | null
          created_at: number
          id: number
          logo_url: string | null
          name: string
          primary_color: string | null
          status: string
          updated_at: number
          welcome_msg: string | null
        }
        Insert: {
          accent_color?: string | null
          account_code: string
          address?: string | null
          created_at?: number
          id?: number
          logo_url?: string | null
          name: string
          primary_color?: string | null
          status?: string
          updated_at?: number
          welcome_msg?: string | null
        }
        Update: {
          accent_color?: string | null
          account_code?: string
          address?: string | null
          created_at?: number
          id?: number
          logo_url?: string | null
          name?: string
          primary_color?: string | null
          status?: string
          updated_at?: number
          welcome_msg?: string | null
        }
        Relationships: []
      }
      users: {
        Row: {
          created_at: number
          display_name: string | null
          email: string | null
          id: number
          is_active: number
          password_hash: string | null
          pin_hash: string
          role: string
          tenant_id: number | null
          username: string
        }
        Insert: {
          created_at?: number
          display_name?: string | null
          email?: string | null
          id?: number
          is_active?: number
          password_hash?: string | null
          pin_hash: string
          role?: string
          tenant_id?: number | null
          username: string
        }
        Update: {
          created_at?: number
          display_name?: string | null
          email?: string | null
          id?: number
          is_active?: number
          password_hash?: string | null
          pin_hash?: string
          role?: string
          tenant_id?: number | null
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
