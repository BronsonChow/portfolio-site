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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      rate_limits: {
        Row: {
          hits: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          hits: number
          key: string
          window_start: string
        }
        Update: {
          hits?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      sheet_abilities: {
        Row: {
          description: string | null
          faction_id: string | null
          id: string | null
          legend: string | null
          name: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          faction_id?: string | null
          id?: string | null
          legend?: string | null
          name?: string | null
          sheet_row: number
        }
        Update: {
          description?: string | null
          faction_id?: string | null
          id?: string | null
          legend?: string | null
          name?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      sheet_datasheets_abilities: {
        Row: {
          ability_id: string | null
          datasheet_id: string | null
          description: string | null
          line: string | null
          model: string | null
          name: string | null
          parameter: string | null
          sheet_row: number
          type: string | null
        }
        ComputedFields: never
        Insert: {
          ability_id?: string | null
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          model?: string | null
          name?: string | null
          parameter?: string | null
          sheet_row: number
          type?: string | null
        }
        Update: {
          ability_id?: string | null
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          model?: string | null
          name?: string | null
          parameter?: string | null
          sheet_row?: number
          type?: string | null
        }
        Relationships: []
      }
      sheet_datasheets_detachment_abilities: {
        Row: {
          datasheet_id: string | null
          detachment_ability_id: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          datasheet_id?: string | null
          detachment_ability_id?: string | null
          sheet_row: number
        }
        Update: {
          datasheet_id?: string | null
          detachment_ability_id?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      sheet_datasheets_keywords: {
        Row: {
          datasheet_id: string | null
          is_faction_keyword: string | null
          keyword: string | null
          model: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          datasheet_id?: string | null
          is_faction_keyword?: string | null
          keyword?: string | null
          model?: string | null
          sheet_row: number
        }
        Update: {
          datasheet_id?: string | null
          is_faction_keyword?: string | null
          keyword?: string | null
          model?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      sheet_datasheets_leader: {
        Row: {
          attached_id: string | null
          leader_id: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          attached_id?: string | null
          leader_id?: string | null
          sheet_row: number
        }
        Update: {
          attached_id?: string | null
          leader_id?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      sheet_datasheets_models: {
        Row: {
          base_size: string | null
          base_size_descr: string | null
          datasheet_id: string | null
          inv_sv: string | null
          inv_sv_descr: string | null
          ld: string | null
          line: string | null
          m: string | null
          name: string | null
          oc: string | null
          sheet_row: number
          sv: string | null
          t: string | null
          w: string | null
        }
        ComputedFields: never
        Insert: {
          base_size?: string | null
          base_size_descr?: string | null
          datasheet_id?: string | null
          inv_sv?: string | null
          inv_sv_descr?: string | null
          ld?: string | null
          line?: string | null
          m?: string | null
          name?: string | null
          oc?: string | null
          sheet_row: number
          sv?: string | null
          t?: string | null
          w?: string | null
        }
        Update: {
          base_size?: string | null
          base_size_descr?: string | null
          datasheet_id?: string | null
          inv_sv?: string | null
          inv_sv_descr?: string | null
          ld?: string | null
          line?: string | null
          m?: string | null
          name?: string | null
          oc?: string | null
          sheet_row?: number
          sv?: string | null
          t?: string | null
          w?: string | null
        }
        Relationships: []
      }
      sheet_datasheets_models_cost: {
        Row: {
          cost: string | null
          datasheet_id: string | null
          description: string | null
          line: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          cost?: string | null
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          sheet_row: number
        }
        Update: {
          cost?: string | null
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      sheet_datasheets_options: {
        Row: {
          button: string | null
          datasheet_id: string | null
          description: string | null
          line: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          button?: string | null
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          sheet_row: number
        }
        Update: {
          button?: string | null
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      sheet_datasheets_unit_composition: {
        Row: {
          datasheet_id: string | null
          description: string | null
          line: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          sheet_row: number
        }
        Update: {
          datasheet_id?: string | null
          description?: string | null
          line?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      sheet_datasheets_wargear: {
        Row: {
          a: string | null
          ap: string | null
          bs_ws: string | null
          d: string | null
          datasheet_id: string | null
          description: string | null
          dice: string | null
          line: string | null
          line_in_wargear: string | null
          name: string | null
          range: string | null
          s: string | null
          sheet_row: number
          type: string | null
        }
        ComputedFields: never
        Insert: {
          a?: string | null
          ap?: string | null
          bs_ws?: string | null
          d?: string | null
          datasheet_id?: string | null
          description?: string | null
          dice?: string | null
          line?: string | null
          line_in_wargear?: string | null
          name?: string | null
          range?: string | null
          s?: string | null
          sheet_row: number
          type?: string | null
        }
        Update: {
          a?: string | null
          ap?: string | null
          bs_ws?: string | null
          d?: string | null
          datasheet_id?: string | null
          description?: string | null
          dice?: string | null
          line?: string | null
          line_in_wargear?: string | null
          name?: string | null
          range?: string | null
          s?: string | null
          sheet_row?: number
          type?: string | null
        }
        Relationships: []
      }
      sheet_detachment_abilities: {
        Row: {
          description: string | null
          detachment: string | null
          detachment_id: string | null
          faction_id: string | null
          id: string | null
          legend: string | null
          name: string | null
          sheet_row: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          detachment?: string | null
          detachment_id?: string | null
          faction_id?: string | null
          id?: string | null
          legend?: string | null
          name?: string | null
          sheet_row: number
        }
        Update: {
          description?: string | null
          detachment?: string | null
          detachment_id?: string | null
          faction_id?: string | null
          id?: string | null
          legend?: string | null
          name?: string | null
          sheet_row?: number
        }
        Relationships: []
      }
      units: {
        Row: {
          abilities: NonNullable<Json>
          created_at: string
          id: number
          movement: number
          name: string
          save: number
          save_invul: number | null
          toughness: number
          user_id: string | null
          wargear: NonNullable<Json>
          wounds: number
        }
        ComputedFields: never
        Insert: {
          abilities?: NonNullable<Json>
          created_at?: string
          id?: never
          movement: number
          name: string
          save: number
          save_invul?: number | null
          toughness: number
          user_id?: string | null
          wargear?: NonNullable<Json>
          wounds: number
        }
        Update: {
          abilities?: NonNullable<Json>
          created_at?: string
          id?: never
          movement?: number
          name?: string
          save?: number
          save_invul?: number | null
          toughness?: number
          user_id?: string | null
          wargear?: NonNullable<Json>
          wounds?: number
        }
        Relationships: []
      }
      user_data: {
        Row: {
          data: NonNullable<Json>
          key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          key: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      rate_limit_hit: {
        Args: { p_key: string; p_window_seconds: number }
        Returns: number
      }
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
