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
      admin_order_notifications: {
        Row: {
          created_at: string
          id: string
          order_code: string
          order_id: string
          read_at: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          order_code: string
          order_id: string
          read_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          order_code?: string
          order_id?: string
          read_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_order_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          last_customer_message_at: string | null
          last_message_at: string
          status: string
          updated_at: string
          visitor_token_hash: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_customer_message_at?: string | null
          last_message_at?: string
          status?: string
          updated_at?: string
          visitor_token_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          last_customer_message_at?: string | null
          last_message_at?: string
          status?: string
          updated_at?: string
          visitor_token_hash?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender: string
        }
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          product_id: string | null
          product_name: string
          quantity_change: number
          reason: string
          stock_after: number
          stock_before: number
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          product_id?: string | null
          product_name: string
          quantity_change: number
          reason: string
          stock_after: number
          stock_before: number
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          product_id?: string | null
          product_name?: string
          quantity_change?: number
          reason?: string
          stock_after?: number
          stock_before?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          carrier: string | null
          code: string
          created_at: string
          customer_address: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string
          id: string
          items: Json
          logistics_notes: string | null
          logistics_status: string
          notes: string | null
          payment_method: string
          province: string | null
          report_filename: string | null
          report_generated_at: string | null
          shipping: number
          status: string
          subtotal: number
          total: number
          tracking_code: string | null
          traffic_source: string | null
          updated_at: string
          zone: string
        }
        Insert: {
          carrier?: string | null
          code: string
          created_at?: string
          customer_address?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          id?: string
          items?: Json
          logistics_notes?: string | null
          logistics_status?: string
          notes?: string | null
          payment_method?: string
          province?: string | null
          report_filename?: string | null
          report_generated_at?: string | null
          shipping?: number
          status?: string
          subtotal?: number
          total?: number
          tracking_code?: string | null
          traffic_source?: string | null
          updated_at?: string
          zone?: string
        }
        Update: {
          carrier?: string | null
          code?: string
          created_at?: string
          customer_address?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          id?: string
          items?: Json
          logistics_notes?: string | null
          logistics_status?: string
          notes?: string | null
          payment_method?: string
          province?: string | null
          report_filename?: string | null
          report_generated_at?: string | null
          shipping?: number
          status?: string
          subtotal?: number
          total?: number
          tracking_code?: string | null
          traffic_source?: string | null
          updated_at?: string
          zone?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          category_slug: string | null
          created_at: string
          description: string | null
          featured: boolean
          id: string
          image: string | null
          images: Json
          low_stock_threshold: number
          name: string
          old_price: number | null
          price: number
          rating: number
          reviews: number
          slug: string | null
          stock: number
          updated_at: string
          video: string | null
        }
        Insert: {
          active?: boolean
          category_slug?: string | null
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: string
          image?: string | null
          images?: Json
          low_stock_threshold?: number
          name: string
          old_price?: number | null
          price?: number
          rating?: number
          reviews?: number
          slug?: string | null
          stock?: number
          updated_at?: string
          video?: string | null
        }
        Update: {
          active?: boolean
          category_slug?: string | null
          created_at?: string
          description?: string | null
          featured?: boolean
          id?: string
          image?: string | null
          images?: Json
          low_stock_threshold?: number
          name?: string
          old_price?: number | null
          price?: number
          rating?: number
          reviews?: number
          slug?: string | null
          stock?: number
          updated_at?: string
          video?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_slug_fkey"
            columns: ["category_slug"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["slug"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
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
      adjust_product_stock: {
        Args: { _delta: number; _product_id: string; _reason: string }
        Returns: number
      }
      admin_pin_exists: { Args: never; Returns: boolean }
      clear_admin_pin: { Args: { _current_pin: string }; Returns: undefined }
      send_customer_chat_message: {
        Args: { _body: string; _visitor_token_hash: string }
        Returns: {
          conversation_id: string
          message_id: string
        }[]
      }
      set_admin_pin: {
        Args: { _current_pin: string; _new_pin: string }
        Returns: undefined
      }
      verify_admin_pin: { Args: { _pin: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "customer"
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
      app_role: ["admin", "customer"],
    },
  },
} as const
