export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      bikes: {
        Row: {
          created_at: string
          id: string
          last_maintenance_at: string | null
          plate: string
          status: Database["public"]["Enums"]["bike_status"]
        }
        Insert: {
          created_at?: string
          id?: string
          last_maintenance_at?: string | null
          plate: string
          status?: Database["public"]["Enums"]["bike_status"]
        }
        Update: {
          created_at?: string
          id?: string
          last_maintenance_at?: string | null
          plate?: string
          status?: Database["public"]["Enums"]["bike_status"]
        }
        Relationships: []
      }
      customer_addresses: {
        Row: {
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          customer_id: string
          id: string
          label: string | null
          lat: number
          line: string
          lng: number
          notes: string | null
        }
        Insert: {
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          customer_id: string
          id?: string
          label?: string | null
          lat: number
          line: string
          lng: number
          notes?: string | null
        }
        Update: {
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          label?: string | null
          lat?: number
          line?: string
          lng?: number
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_addresses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          phone: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      deliveries: {
        Row: {
          created_at: string
          customer_id: string
          dropoff_contact_name: string | null
          dropoff_contact_phone: string | null
          dropoff_lat: number
          dropoff_line: string
          dropoff_lng: number
          dropoff_notes: string | null
          fare_amount: number | null
          id: string
          package_photo_url: string | null
          package_size: Database["public"]["Enums"]["package_size"]
          pickup_contact_name: string | null
          pickup_contact_phone: string | null
          pickup_lat: number
          pickup_line: string
          pickup_lng: number
          pickup_notes: string | null
          proof_of_delivery_url: string | null
          rider_id: string | null
          scheduled_for: string | null
          status: Database["public"]["Enums"]["delivery_status"]
        }
        Insert: {
          created_at?: string
          customer_id: string
          dropoff_contact_name?: string | null
          dropoff_contact_phone?: string | null
          dropoff_lat: number
          dropoff_line: string
          dropoff_lng: number
          dropoff_notes?: string | null
          fare_amount?: number | null
          id?: string
          package_photo_url?: string | null
          package_size: Database["public"]["Enums"]["package_size"]
          pickup_contact_name?: string | null
          pickup_contact_phone?: string | null
          pickup_lat: number
          pickup_line: string
          pickup_lng: number
          pickup_notes?: string | null
          proof_of_delivery_url?: string | null
          rider_id?: string | null
          scheduled_for?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
        }
        Update: {
          created_at?: string
          customer_id?: string
          dropoff_contact_name?: string | null
          dropoff_contact_phone?: string | null
          dropoff_lat?: number
          dropoff_line?: string
          dropoff_lng?: number
          dropoff_notes?: string | null
          fare_amount?: number | null
          id?: string
          package_photo_url?: string | null
          package_size?: Database["public"]["Enums"]["package_size"]
          pickup_contact_name?: string | null
          pickup_contact_phone?: string | null
          pickup_lat?: number
          pickup_line?: string
          pickup_lng?: number
          pickup_notes?: string | null
          proof_of_delivery_url?: string | null
          rider_id?: string | null
          scheduled_for?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "riders"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_status_events: {
        Row: {
          at: string
          changed_by: string | null
          delivery_id: string
          id: string
          status: Database["public"]["Enums"]["delivery_status"]
        }
        Insert: {
          at?: string
          changed_by?: string | null
          delivery_id: string
          id?: string
          status: Database["public"]["Enums"]["delivery_status"]
        }
        Update: {
          at?: string
          changed_by?: string | null
          delivery_id?: string
          id?: string
          status?: Database["public"]["Enums"]["delivery_status"]
        }
        Relationships: [
          {
            foreignKeyName: "delivery_status_events_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          created_at: string
          delivery_id: string
          id: string
          sender: Database["public"]["Enums"]["message_sender"]
          sender_id: string | null
          text: string
        }
        Insert: {
          created_at?: string
          delivery_id: string
          id?: string
          sender: Database["public"]["Enums"]["message_sender"]
          sender_id?: string | null
          text: string
        }
        Update: {
          created_at?: string
          delivery_id?: string
          id?: string
          sender?: Database["public"]["Enums"]["message_sender"]
          sender_id?: string | null
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          delivery_id: string
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          status: Database["public"]["Enums"]["payment_status"]
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          delivery_id: string
          id?: string
          method: Database["public"]["Enums"]["payment_method"]
          status: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          delivery_id?: string
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payments_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: true
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
        ]
      }
      ratings: {
        Row: {
          comment: string | null
          created_at: string
          customer_id: string
          delivery_id: string
          id: string
          rider_id: string
          stars: number
        }
        Insert: {
          comment?: string | null
          created_at?: string
          customer_id: string
          delivery_id: string
          id?: string
          rider_id: string
          stars: number
        }
        Update: {
          comment?: string | null
          created_at?: string
          customer_id?: string
          delivery_id?: string
          id?: string
          rider_id?: string
          stars?: number
        }
        Relationships: [
          {
            foreignKeyName: "ratings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: true
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "riders"
            referencedColumns: ["id"]
          },
        ]
      }
      riders: {
        Row: {
          created_at: string
          emergency_contact: string | null
          employment_status: Database["public"]["Enums"]["rider_employment_status"]
          full_name: string
          id: string
          must_change_pin: boolean
          phone: string
          photo_url: string | null
        }
        Insert: {
          created_at?: string
          emergency_contact?: string | null
          employment_status?: Database["public"]["Enums"]["rider_employment_status"]
          full_name: string
          id: string
          must_change_pin?: boolean
          phone: string
          photo_url?: string | null
        }
        Update: {
          created_at?: string
          emergency_contact?: string | null
          employment_status?: Database["public"]["Enums"]["rider_employment_status"]
          full_name?: string
          id?: string
          must_change_pin?: boolean
          phone?: string
          photo_url?: string | null
        }
        Relationships: []
      }
      shifts: {
        Row: {
          bike_id: string
          cash_collected_total: number | null
          created_at: string
          end_checklist_passed: boolean | null
          ended_at: string | null
          id: string
          rider_id: string
          start_checklist_passed: boolean | null
          started_at: string
          status: Database["public"]["Enums"]["shift_status"]
        }
        Insert: {
          bike_id: string
          cash_collected_total?: number | null
          created_at?: string
          end_checklist_passed?: boolean | null
          ended_at?: string | null
          id?: string
          rider_id: string
          start_checklist_passed?: boolean | null
          started_at?: string
          status?: Database["public"]["Enums"]["shift_status"]
        }
        Update: {
          bike_id?: string
          cash_collected_total?: number | null
          created_at?: string
          end_checklist_passed?: boolean | null
          ended_at?: string | null
          id?: string
          rider_id?: string
          start_checklist_passed?: boolean | null
          started_at?: string
          status?: Database["public"]["Enums"]["shift_status"]
        }
        Relationships: [
          {
            foreignKeyName: "shifts_bike_id_fkey"
            columns: ["bike_id"]
            isOneToOne: false
            referencedRelation: "bikes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shifts_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "riders"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: never; Returns: boolean }
      is_rider: { Args: never; Returns: boolean }
    }
    Enums: {
      bike_status: "available" | "in_use" | "maintenance" | "broken"
      delivery_status:
        | "pending"
        | "assigned"
        | "heading_to_pickup"
        | "picked_up"
        | "in_transit"
        | "delivered"
        | "cancelled"
      message_sender: "customer" | "rider"
      package_size: "small" | "medium" | "large"
      payment_method: "card" | "transfer" | "cash"
      payment_status: "hold" | "captured" | "refunded" | "failed"
      rider_employment_status: "active" | "suspended" | "terminated"
      shift_status: "active" | "ended"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      bike_status: ["available", "in_use", "maintenance", "broken"],
      delivery_status: [
        "pending",
        "assigned",
        "heading_to_pickup",
        "picked_up",
        "in_transit",
        "delivered",
        "cancelled",
      ],
      message_sender: ["customer", "rider"],
      package_size: ["small", "medium", "large"],
      payment_method: ["card", "transfer", "cash"],
      payment_status: ["hold", "captured", "refunded", "failed"],
      rider_employment_status: ["active", "suspended", "terminated"],
      shift_status: ["active", "ended"],
    },
  },
} as const

