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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          email: string
          id: string
          password_hash: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          password_hash: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          password_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      brand_management: {
        Row: {
          brand_name: string
          created_at: string
          custom_logo_url: string | null
          id: string
          is_active: boolean
          logo_url: string | null
          sort_order: number
          updated_at: string
          vendor_name: string | null
        }
        Insert: {
          brand_name: string
          created_at?: string
          custom_logo_url?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          sort_order?: number
          updated_at?: string
          vendor_name?: string | null
        }
        Update: {
          brand_name?: string
          created_at?: string
          custom_logo_url?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          sort_order?: number
          updated_at?: string
          vendor_name?: string | null
        }
        Relationships: []
      }
      carts: {
        Row: {
          created_at: string
          handle: string | null
          id: string
          image: string | null
          price: number
          product_id: string
          quantity: number
          title: string
          updated_at: string
          user_id: string
          variant_id: string
          variant_title: string | null
        }
        Insert: {
          created_at?: string
          handle?: string | null
          id?: string
          image?: string | null
          price: number
          product_id: string
          quantity?: number
          title: string
          updated_at?: string
          user_id: string
          variant_id: string
          variant_title?: string | null
        }
        Update: {
          created_at?: string
          handle?: string | null
          id?: string
          image?: string | null
          price?: number
          product_id?: string
          quantity?: number
          title?: string
          updated_at?: string
          user_id?: string
          variant_id?: string
          variant_title?: string | null
        }
        Relationships: []
      }
      category_settings: {
        Row: {
          collection_id: string
          created_at: string
          featured: boolean
          id: string
          sort_priority: number
          updated_at: string
          visible: boolean
        }
        Insert: {
          collection_id: string
          created_at?: string
          featured?: boolean
          id?: string
          sort_priority?: number
          updated_at?: string
          visible?: boolean
        }
        Update: {
          collection_id?: string
          created_at?: string
          featured?: boolean
          id?: string
          sort_priority?: number
          updated_at?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "category_settings_category_id_fkey"
            columns: ["collection_id"]
            isOneToOne: true
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          created_at: string
          id: string
          name: string
          parent_id: string | null
          shopify_collection_id: string | null
          sort_order: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
          shopify_collection_id?: string | null
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
          shopify_collection_id?: string | null
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_sections: {
        Row: {
          accent_color: string | null
          collection_id: string | null
          created_at: string
          id: string
          is_active: boolean
          layout_style: string | null
          section_name: string
          show_discount: boolean | null
          show_prices: boolean | null
          sort_order: number
          spacing: string | null
          title: string
          updated_at: string
          visual_theme: string | null
        }
        Insert: {
          accent_color?: string | null
          collection_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          layout_style?: string | null
          section_name: string
          show_discount?: boolean | null
          show_prices?: boolean | null
          sort_order?: number
          spacing?: string | null
          title: string
          updated_at?: string
          visual_theme?: string | null
        }
        Update: {
          accent_color?: string | null
          collection_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          layout_style?: string | null
          section_name?: string
          show_discount?: boolean | null
          show_prices?: boolean | null
          sort_order?: number
          spacing?: string | null
          title?: string
          updated_at?: string
          visual_theme?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "featured_sections_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      hero_slides: {
        Row: {
          button_collection_text: string | null
          button_link: string | null
          button_text: string | null
          collection_id: string | null
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          button_collection_text?: string | null
          button_link?: string | null
          button_text?: string | null
          collection_id?: string | null
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          button_collection_text?: string | null
          button_link?: string | null
          button_text?: string | null
          collection_id?: string | null
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hero_slides_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          billing_address: Json | null
          created_at: string
          currency: string | null
          customer_info: Json | null
          email: string
          financial_status: string | null
          fulfillment_status: string | null
          id: string
          line_items: Json | null
          order_number: string | null
          shipping_address: Json | null
          shopify_order_id: string | null
          subtotal_price: number | null
          total_price: number
          total_tax: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          billing_address?: Json | null
          created_at?: string
          currency?: string | null
          customer_info?: Json | null
          email: string
          financial_status?: string | null
          fulfillment_status?: string | null
          id?: string
          line_items?: Json | null
          order_number?: string | null
          shipping_address?: Json | null
          shopify_order_id?: string | null
          subtotal_price?: number | null
          total_price: number
          total_tax?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          billing_address?: Json | null
          created_at?: string
          currency?: string | null
          customer_info?: Json | null
          email?: string
          financial_status?: string | null
          fulfillment_status?: string | null
          id?: string
          line_items?: Json | null
          order_number?: string | null
          shipping_address?: Json | null
          shopify_order_id?: string | null
          subtotal_price?: number | null
          total_price?: number
          total_tax?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      product_collections: {
        Row: {
          collection_id: string
          created_at: string
          id: string
          product_id: string
        }
        Insert: {
          collection_id: string
          created_at?: string
          id?: string
          product_id: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_collections_category_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          available: boolean | null
          compare_at_price: number | null
          created_at: string
          default_variant_id: string | null
          description: string | null
          id: string
          images: Json | null
          price: number | null
          product_type: string | null
          shopify_id: string
          tags: string[] | null
          title: string
          updated_at: string
          variants: Json | null
          vendor: string | null
        }
        Insert: {
          available?: boolean | null
          compare_at_price?: number | null
          created_at?: string
          default_variant_id?: string | null
          description?: string | null
          id: string
          images?: Json | null
          price?: number | null
          product_type?: string | null
          shopify_id: string
          tags?: string[] | null
          title: string
          updated_at?: string
          variants?: Json | null
          vendor?: string | null
        }
        Update: {
          available?: boolean | null
          compare_at_price?: number | null
          created_at?: string
          default_variant_id?: string | null
          description?: string | null
          id?: string
          images?: Json | null
          price?: number | null
          product_type?: string | null
          shopify_id?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          variants?: Json | null
          vendor?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      promotional_banners: {
        Row: {
          background_color: string
          created_at: string
          id: string
          is_active: boolean
          sort_order: number
          text_color: string
          title: string
          updated_at: string
        }
        Insert: {
          background_color?: string
          created_at?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          text_color?: string
          title: string
          updated_at?: string
        }
        Update: {
          background_color?: string
          created_at?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          text_color?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      section_presets: {
        Row: {
          created_at: string | null
          fields: Json
          id: string
          is_active: boolean | null
          preset_name: string
          preset_type: string
          section_key: string
          section_title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          fields?: Json
          id?: string
          is_active?: boolean | null
          preset_name: string
          preset_type: string
          section_key: string
          section_title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          fields?: Json
          id?: string
          is_active?: boolean | null
          preset_name?: string
          preset_type?: string
          section_key?: string
          section_title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      security_audit_logs: {
        Row: {
          action: string
          created_at: string
          error_message: string | null
          id: string
          ip_address: unknown | null
          record_id: string | null
          success: boolean
          table_name: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          error_message?: string | null
          id?: string
          ip_address?: unknown | null
          record_id?: string | null
          success?: boolean
          table_name: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          error_message?: string | null
          id?: string
          ip_address?: unknown | null
          record_id?: string | null
          success?: boolean
          table_name?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      setup_status: {
        Row: {
          created_at: string
          id: string
          last_sync: string | null
          products_synced: boolean | null
          setup_completed: boolean | null
          shopify_configured: boolean | null
          shopify_domain: string | null
          supabase_configured: boolean | null
          total_products: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_sync?: string | null
          products_synced?: boolean | null
          setup_completed?: boolean | null
          shopify_configured?: boolean | null
          shopify_domain?: string | null
          supabase_configured?: boolean | null
          total_products?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_sync?: string | null
          products_synced?: boolean | null
          setup_completed?: boolean | null
          shopify_configured?: boolean | null
          shopify_domain?: string | null
          supabase_configured?: boolean | null
          total_products?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      shopify_config: {
        Row: {
          created_at: string
          currency: string | null
          domain: string | null
          id: string
          is_encrypted: boolean | null
          logo_url: string | null
          primary_color: string | null
          secondary_color: string | null
          store_name: string | null
          store_url: string
          storefront_access_token: string
          storefront_access_token_encrypted: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string | null
          domain?: string | null
          id?: string
          is_encrypted?: boolean | null
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          store_name?: string | null
          store_url: string
          storefront_access_token: string
          storefront_access_token_encrypted?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          domain?: string | null
          id?: string
          is_encrypted?: boolean | null
          logo_url?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          store_name?: string | null
          store_url?: string
          storefront_access_token?: string
          storefront_access_token_encrypted?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      shopify_orders: {
        Row: {
          billing_address: Json | null
          created_at: string
          currency: string | null
          customer_data: Json | null
          customer_name: string | null
          email: string
          financial_status: string | null
          fulfillment_status: string | null
          id: string
          line_items: Json | null
          order_number: string | null
          phone: string | null
          shipping_address: Json | null
          shopify_order_id: string
          total_price: number | null
          updated_at: string
        }
        Insert: {
          billing_address?: Json | null
          created_at?: string
          currency?: string | null
          customer_data?: Json | null
          customer_name?: string | null
          email: string
          financial_status?: string | null
          fulfillment_status?: string | null
          id?: string
          line_items?: Json | null
          order_number?: string | null
          phone?: string | null
          shipping_address?: Json | null
          shopify_order_id: string
          total_price?: number | null
          updated_at?: string
        }
        Update: {
          billing_address?: Json | null
          created_at?: string
          currency?: string | null
          customer_data?: Json | null
          customer_name?: string | null
          email?: string
          financial_status?: string | null
          fulfillment_status?: string | null
          id?: string
          line_items?: Json | null
          order_number?: string | null
          phone?: string | null
          shipping_address?: Json | null
          shopify_order_id?: string
          total_price?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          alt_text: string | null
          button_link: string | null
          button_text: string | null
          collection_id: string | null
          created_at: string
          description: string | null
          display_style: string | null
          field_key: string | null
          field_type: string | null
          id: string
          is_active: boolean | null
          key: string
          layout_style: string | null
          link_url: string | null
          max_visible_items: number | null
          media_url: string | null
          products_limit: number | null
          section: string | null
          section_id: string | null
          selected_collections: string[] | null
          show_add_to_cart: boolean | null
          show_discount: boolean | null
          show_icons: boolean | null
          show_prices: boolean | null
          show_quick_view: boolean | null
          sort_order_setting: string | null
          updated_at: string
          value: string
        }
        Insert: {
          alt_text?: string | null
          button_link?: string | null
          button_text?: string | null
          collection_id?: string | null
          created_at?: string
          description?: string | null
          display_style?: string | null
          field_key?: string | null
          field_type?: string | null
          id?: string
          is_active?: boolean | null
          key: string
          layout_style?: string | null
          link_url?: string | null
          max_visible_items?: number | null
          media_url?: string | null
          products_limit?: number | null
          section?: string | null
          section_id?: string | null
          selected_collections?: string[] | null
          show_add_to_cart?: boolean | null
          show_discount?: boolean | null
          show_icons?: boolean | null
          show_prices?: boolean | null
          show_quick_view?: boolean | null
          sort_order_setting?: string | null
          updated_at?: string
          value: string
        }
        Update: {
          alt_text?: string | null
          button_link?: string | null
          button_text?: string | null
          collection_id?: string | null
          created_at?: string
          description?: string | null
          display_style?: string | null
          field_key?: string | null
          field_type?: string | null
          id?: string
          is_active?: boolean | null
          key?: string
          layout_style?: string | null
          link_url?: string | null
          max_visible_items?: number | null
          media_url?: string | null
          products_limit?: number | null
          section?: string | null
          section_id?: string | null
          selected_collections?: string[] | null
          show_add_to_cart?: boolean | null
          show_discount?: boolean | null
          show_icons?: boolean | null
          show_prices?: boolean | null
          show_quick_view?: boolean | null
          sort_order_setting?: string | null
          updated_at?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_content_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_content_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "site_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      site_content_fields: {
        Row: {
          created_at: string
          field_description: string | null
          field_key: string
          field_label: string
          field_type: string
          id: string
          is_required: boolean
          section_id: string
          sort_order: number
          updated_at: string
          validation_rules: Json | null
        }
        Insert: {
          created_at?: string
          field_description?: string | null
          field_key: string
          field_label: string
          field_type: string
          id?: string
          is_required?: boolean
          section_id: string
          sort_order?: number
          updated_at?: string
          validation_rules?: Json | null
        }
        Update: {
          created_at?: string
          field_description?: string | null
          field_key?: string
          field_label?: string
          field_type?: string
          id?: string
          is_required?: boolean
          section_id?: string
          sort_order?: number
          updated_at?: string
          validation_rules?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "site_content_fields_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "site_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      site_sections: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          parent_section: string | null
          section_key: string
          section_title: string
          section_type: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          parent_section?: string | null
          section_key: string
          section_title: string
          section_type: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          parent_section?: string | null
          section_key?: string
          section_title?: string
          section_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      tidio_analytics: {
        Row: {
          avg_resolution_time_hours: number | null
          avg_response_time_minutes: number | null
          created_at: string
          date: string
          id: string
          new_conversations: number | null
          resolved_conversations: number | null
          satisfaction_rating: number | null
          total_conversations: number | null
          total_messages: number | null
          unique_visitors: number | null
          updated_at: string
        }
        Insert: {
          avg_resolution_time_hours?: number | null
          avg_response_time_minutes?: number | null
          created_at?: string
          date: string
          id?: string
          new_conversations?: number | null
          resolved_conversations?: number | null
          satisfaction_rating?: number | null
          total_conversations?: number | null
          total_messages?: number | null
          unique_visitors?: number | null
          updated_at?: string
        }
        Update: {
          avg_resolution_time_hours?: number | null
          avg_response_time_minutes?: number | null
          created_at?: string
          date?: string
          id?: string
          new_conversations?: number | null
          resolved_conversations?: number | null
          satisfaction_rating?: number | null
          total_conversations?: number | null
          total_messages?: number | null
          unique_visitors?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      tidio_config: {
        Row: {
          client_id: string | null
          client_secret: string | null
          created_at: string
          id: string
          is_active: boolean
          project_name: string | null
          public_key: string
          sync_enabled: boolean
          updated_at: string
          webhook_url: string | null
        }
        Insert: {
          client_id?: string | null
          client_secret?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          project_name?: string | null
          public_key: string
          sync_enabled?: boolean
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          client_id?: string | null
          client_secret?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          project_name?: string | null
          public_key?: string
          sync_enabled?: boolean
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      tidio_contacts: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          custom_properties: Json | null
          email: string | null
          first_visit: string | null
          id: string
          is_return_visitor: boolean | null
          last_visit: string | null
          name: string | null
          page_views: number | null
          phone: string | null
          tidio_contact_id: string
          updated_at: string
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          custom_properties?: Json | null
          email?: string | null
          first_visit?: string | null
          id?: string
          is_return_visitor?: boolean | null
          last_visit?: string | null
          name?: string | null
          page_views?: number | null
          phone?: string | null
          tidio_contact_id: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          custom_properties?: Json | null
          email?: string | null
          first_visit?: string | null
          id?: string
          is_return_visitor?: boolean | null
          last_visit?: string | null
          name?: string | null
          page_views?: number | null
          phone?: string | null
          tidio_contact_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      tidio_conversations: {
        Row: {
          agent_email: string | null
          agent_name: string | null
          created_at: string
          custom_properties: Json | null
          id: string
          last_message_at: string | null
          messages: Json | null
          rating: number | null
          status: string
          tags: string[] | null
          tidio_conversation_id: string
          updated_at: string
          visitor_email: string | null
          visitor_id: string | null
          visitor_name: string | null
          visitor_phone: string | null
        }
        Insert: {
          agent_email?: string | null
          agent_name?: string | null
          created_at?: string
          custom_properties?: Json | null
          id?: string
          last_message_at?: string | null
          messages?: Json | null
          rating?: number | null
          status?: string
          tags?: string[] | null
          tidio_conversation_id: string
          updated_at?: string
          visitor_email?: string | null
          visitor_id?: string | null
          visitor_name?: string | null
          visitor_phone?: string | null
        }
        Update: {
          agent_email?: string | null
          agent_name?: string | null
          created_at?: string
          custom_properties?: Json | null
          id?: string
          last_message_at?: string | null
          messages?: Json | null
          rating?: number | null
          status?: string
          tags?: string[] | null
          tidio_conversation_id?: string
          updated_at?: string
          visitor_email?: string | null
          visitor_id?: string | null
          visitor_name?: string | null
          visitor_phone?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      decrypt_sensitive_data: {
        Args: { encrypted_data: string; key_name?: string }
        Returns: string
      }
      encrypt_sensitive_data: {
        Args: { data: string; key_name?: string }
        Returns: string
      }
      is_admin: {
        Args: { user_id?: string }
        Returns: boolean
      }
      is_admin_enhanced: {
        Args: { user_id?: string }
        Returns: boolean
      }
      log_admin_action: {
        Args:
          | {
              action_type: string
              details?: Json
              target_id?: string
              target_table: string
            }
          | { action_type: string; target_id?: string; target_table: string }
        Returns: undefined
      }
      mask_email: {
        Args: { email: string }
        Returns: string
      }
      mask_phone: {
        Args: { phone: string }
        Returns: string
      }
      swap_section_order: {
        Args: { section_id_1: string; section_id_2: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
