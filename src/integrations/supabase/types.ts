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
      document_annotations: {
        Row: {
          annotation_type: string
          created_at: string
          document_id: string
          geometry: NonNullable<Json>
          id: string
          page_number: number
          selected_text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          annotation_type: string
          created_at?: string
          document_id: string
          geometry?: NonNullable<Json>
          id?: string
          page_number: number
          selected_text?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          annotation_type?: string
          created_at?: string
          document_id?: string
          geometry?: NonNullable<Json>
          id?: string
          page_number?: number
          selected_text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_annotations_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_citations: {
        Row: {
          accessed_date: string | null
          authors: NonNullable<Json>
          citation_key: string
          created_at: string
          document_id: string
          doi_or_url: string
          id: string
          issue: string
          pages: string
          publication_year: number | null
          publisher_or_journal: string
          source_type: string
          title: string
          updated_at: string
          user_id: string
          volume: string
        }
        ComputedFields: never
        Insert: {
          accessed_date?: string | null
          authors?: NonNullable<Json>
          citation_key?: string
          created_at?: string
          document_id: string
          doi_or_url?: string
          id?: string
          issue?: string
          pages?: string
          publication_year?: number | null
          publisher_or_journal?: string
          source_type?: string
          title?: string
          updated_at?: string
          user_id: string
          volume?: string
        }
        Update: {
          accessed_date?: string | null
          authors?: NonNullable<Json>
          citation_key?: string
          created_at?: string
          document_id?: string
          doi_or_url?: string
          id?: string
          issue?: string
          pages?: string
          publication_year?: number | null
          publisher_or_journal?: string
          source_type?: string
          title?: string
          updated_at?: string
          user_id?: string
          volume?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_citations_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: true
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_notes: {
        Row: {
          content: string
          created_at: string
          document_id: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          document_id: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          document_id?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_notes_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: true
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string
          file_size: number
          file_type: string
          id: string
          last_opened_at: string | null
          storage_provider: string
          storage_ref: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_size?: number
          file_type?: string
          id?: string
          last_opened_at?: string | null
          storage_provider?: string
          storage_ref: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_size?: number
          file_type?: string
          id?: string
          last_opened_at?: string | null
          storage_provider?: string
          storage_ref?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      finding_memos: {
        Row: {
          content: string
          finding_key: string
          id: string
          study_id: number
          updated_at: string
          updated_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string
          finding_key: string
          id?: string
          study_id: number
          updated_at?: string
          updated_by_email?: string | null
        }
        Update: {
          content?: string
          finding_key?: string
          id?: string
          study_id?: number
          updated_at?: string
          updated_by_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finding_memos_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "research_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      note_references: {
        Row: {
          citation_key: string
          created_at: string
          document_id: string
          id: string
          reference_data: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          citation_key?: string
          created_at?: string
          document_id: string
          id?: string
          reference_data?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          citation_key?: string
          created_at?: string
          document_id?: string
          id?: string
          reference_data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_references_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          citation_style: string
          created_at: string
          current_tools: string[]
          display_name: string | null
          export_include_source: boolean
          field: string | null
          id: string
          onboarding_completed: boolean
          purpose: string | null
          reading_types: string[]
          resume_reading: boolean
          role_type: string | null
          storage_quota_bytes: number
          theme: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          citation_style?: string
          created_at?: string
          current_tools?: string[]
          display_name?: string | null
          export_include_source?: boolean
          field?: string | null
          id: string
          onboarding_completed?: boolean
          purpose?: string | null
          reading_types?: string[]
          resume_reading?: boolean
          role_type?: string | null
          storage_quota_bytes?: number
          theme?: string
          updated_at?: string
        }
        Update: {
          citation_style?: string
          created_at?: string
          current_tools?: string[]
          display_name?: string | null
          export_include_source?: boolean
          field?: string | null
          id?: string
          onboarding_completed?: boolean
          purpose?: string | null
          reading_types?: string[]
          resume_reading?: boolean
          role_type?: string | null
          storage_quota_bytes?: number
          theme?: string
          updated_at?: string
        }
        Relationships: []
      }
      research_export_log: {
        Row: {
          export_format: string
          exported_at: string
          exported_by_email: string
          id: string
          response_count: number
          study_id: number
        }
        ComputedFields: never
        Insert: {
          export_format?: string
          exported_at?: string
          exported_by_email: string
          id?: string
          response_count?: number
          study_id: number
        }
        Update: {
          export_format?: string
          exported_at?: string
          exported_by_email?: string
          id?: string
          response_count?: number
          study_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "research_export_log_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "research_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      research_studies: {
        Row: {
          active_version: string
          closed_at: string | null
          created_at: string
          id: number
          scheduled_deletion_at: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_version?: string
          closed_at?: string | null
          created_at?: string
          id: number
          scheduled_deletion_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          active_version?: string
          closed_at?: string | null
          created_at?: string
          id?: number
          scheduled_deletion_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      researcher_roles: {
        Row: {
          added_by_email: string | null
          created_at: string
          email: string
          role: string
        }
        ComputedFields: never
        Insert: {
          added_by_email?: string | null
          created_at?: string
          email: string
          role: string
        }
        Update: {
          added_by_email?: string | null
          created_at?: string
          email?: string
          role?: string
        }
        Relationships: []
      }
      researcher_visits: {
        Row: {
          email: string
          last_visited_at: string
          study_id: number
        }
        ComputedFields: never
        Insert: {
          email: string
          last_visited_at?: string
          study_id: number
        }
        Update: {
          email?: string
          last_visited_at?: string
          study_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "researcher_visits_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "research_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      response_theme_tags: {
        Row: {
          applied_at: string
          applied_by_email: string
          code_id: string
          id: string
          question_id: string
          response_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          applied_by_email: string
          code_id: string
          id?: string
          question_id: string
          response_id: string
        }
        Update: {
          applied_at?: string
          applied_by_email?: string
          code_id?: string
          id?: string
          question_id?: string
          response_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "response_theme_tags_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "theme_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "response_theme_tags_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "survey_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_responses: {
        Row: {
          answers: NonNullable<Json>
          duration_seconds: number | null
          id: string
          questionnaire_version: string
          study_id: number
          submitted_at: string
          withdrawal_token_hash: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          duration_seconds?: number | null
          id?: string
          questionnaire_version?: string
          study_id: number
          submitted_at?: string
          withdrawal_token_hash: string
        }
        Update: {
          answers?: NonNullable<Json>
          duration_seconds?: number | null
          id?: string
          questionnaire_version?: string
          study_id?: number
          submitted_at?: string
          withdrawal_token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_responses_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "research_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      theme_codes: {
        Row: {
          created_at: string
          created_by_email: string | null
          id: string
          name: string
          study_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_email?: string | null
          id?: string
          name: string
          study_id: number
        }
        Update: {
          created_at?: string
          created_by_email?: string | null
          id?: string
          name?: string
          study_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "theme_codes_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "research_studies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_email: { Args: Record<PropertyKey, never>; Returns: string }
      get_researcher_role: { Args: Record<PropertyKey, never>; Returns: string }
      is_research_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_researcher: { Args: Record<PropertyKey, never>; Returns: boolean }
      purge_expired_research_studies: {
        Args: Record<PropertyKey, never>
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
