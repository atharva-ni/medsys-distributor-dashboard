// Hand-written types mirroring schema.sql. Keep in sync with the deployed Supabase schema.

export type StaffRole = "admin" | "accountant" | "delivery" | "sales";

export type OrderStatus =
  | "confirmed"
  | "dispatched"
  | "billed"
  | "delivered"
  | "cancelled";

export type DraftOrderStatus =
  | "draft"
  | "pending_confirmation"
  | "converted"
  | "cancelled";

export type ConversationStatus = "bot" | "human_active";

export type BotStep =
  | "menu"
  | "awaiting_medicine"
  | "awaiting_quantity"
  | "reviewing"
  | "awaiting_billing";

export type MessageDirection = "inbound" | "outbound";

export type DiscountType = "flat" | "percentage";

export type PrintJobStatus = "pending" | "printed" | "failed";

export type Distributor = {
  id: string;
  name: string;
  whatsapp_number: string;
  contact_person: string | null;
  address: string | null;
  gst_number: string | null;
  credit_limit: number;
  payment_terms_days: number;
  is_active: boolean;
  created_at: string;
};

export type Staff = {
  id: string;
  name: string;
  role: StaffRole;
  created_at: string;
};

export type Medicine = {
  id: string;
  name: string;
  generic_name: string | null;
  manufacturer: string | null;
  unit: string | null;
  hsn_code: string | null;
  base_price: number;
  requires_prescription: boolean;
  is_active: boolean;
  created_at: string;
};

export type InventoryBatch = {
  id: string;
  medicine_id: string;
  batch_number: string;
  quantity: number;
  expiry_date: string;
  warehouse_location: string | null;
  created_at: string;
};

export type AvailableStock = {
  medicine_id: string;
  available_qty: number;
};

export type DistributorPricing = {
  id: string;
  distributor_id: string;
  medicine_id: string;
  price: number;
};

export type DistributorDiscount = {
  id: string;
  distributor_id: string;
  discount_type: DiscountType;
  discount_value: number;
  value?: number;
  notes?: string | null;
};

export type WhatsappConversation = {
  id: string;
  distributor_id: string;
  status: ConversationStatus;
  bot_step: BotStep;
  context: Record<string, unknown>;
  updated_at: string;
};

export type WhatsappMessage = {
  id: string;
  conversation_id: string;
  direction: MessageDirection;
  body: string | null;
  wa_message_id: string | null;
  button_id: string | null;
  list_id: string | null;
  list_title: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  attachment_type?: string | null;
  created_at: string;
};

export type BotOrderDraft = {
  id: string;
  conversation_id: string;
  status: DraftOrderStatus;
  created_at: string;
};

export type BotOrderDraftItem = {
  id: string;
  draft_id: string;
  medicine_id: string;
  medicine_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export type Order = {
  id: string;
  order_number: string;
  distributor_id: string;
  status: OrderStatus;
  subtotal?: number;
  total: number;
  dispatched_at?: string | null;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  medicine_id: string;
  medicine_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export type Invoice = {
  id: string;
  order_id: string;
  invoice_number: string;
  discount_amount?: number;
  discount_applied?: number;
  total_after_discount?: number;
  final_total?: number;
  pdf_url: string | null;
  sent_at: string | null;
  created_at: string;
};

export type PrintJob = {
  id: string;
  order_id: string;
  status: PrintJobStatus;
  created_at: string;
  printed_at: string | null;
};

// ---- postgrest-js table/view/schema helper shapes ----
// Every entry below needs Row/Insert/Update/Relationships (Views omit
// Insert/Update) so `SupabaseClient<Database>` can infer query results
// instead of collapsing them to `never`.

interface Table<Row, Insert, Update = Partial<Insert>> {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
}

interface View<Row> {
  Row: Row;
  Relationships: [];
}

export interface Database {
  public: {
    Tables: {
      distributors: Table<
        Distributor,
        {
          id?: string;
          name: string;
          whatsapp_number: string;
          contact_person?: string | null;
          address?: string | null;
          gst_number?: string | null;
          credit_limit?: number;
          payment_terms_days?: number;
          is_active?: boolean;
          created_at?: string;
        }
      >;
      staff: Table<
        Staff,
        {
          id: string;
          name: string;
          role: StaffRole;
          created_at?: string;
        }
      >;
      medicines: Table<
        Medicine,
        {
          id?: string;
          name: string;
          generic_name?: string | null;
          manufacturer?: string | null;
          unit?: string | null;
          hsn_code?: string | null;
          base_price: number;
          requires_prescription?: boolean;
          is_active?: boolean;
          created_at?: string;
        }
      >;
      inventory_batches: Table<
        InventoryBatch,
        {
          id?: string;
          medicine_id: string;
          batch_number: string;
          quantity?: number;
          expiry_date: string;
          warehouse_location?: string | null;
          created_at?: string;
        }
      >;
      distributor_pricing: Table<
        DistributorPricing,
        {
          id?: string;
          distributor_id: string;
          medicine_id: string;
          price: number;
        }
      >;
      distributor_discounts: Table<
        DistributorDiscount,
        {
          id?: string;
          distributor_id: string;
          discount_type: DiscountType;
          discount_value?: number;
          value?: number;
          notes?: string | null;
        }
      >;
      whatsapp_conversations: Table<
        WhatsappConversation,
        {
          id?: string;
          distributor_id: string;
          status?: ConversationStatus;
          bot_step?: BotStep;
          context?: Record<string, unknown>;
          updated_at?: string;
        }
      >;
      whatsapp_messages: Table<
        WhatsappMessage,
        {
          id?: string;
          conversation_id: string;
          direction: MessageDirection;
          body?: string | null;
          wa_message_id?: string | null;
          button_id?: string | null;
          list_id?: string | null;
          list_title?: string | null;
          attachment_url?: string | null;
          attachment_name?: string | null;
          attachment_type?: string | null;
          created_at?: string;
        }
      >;
      bot_order_drafts: Table<
        BotOrderDraft,
        {
          id?: string;
          conversation_id: string;
          status?: DraftOrderStatus;
          created_at?: string;
        }
      >;
      bot_order_draft_items: Table<
        BotOrderDraftItem,
        {
          id?: string;
          draft_id: string;
          medicine_id: string;
          medicine_name: string;
          quantity: number;
          unit_price: number;
          line_total: number;
        }
      >;
      orders: Table<
        Order,
        {
          id?: string;
          order_number?: string;
          distributor_id: string;
          status?: OrderStatus;
          subtotal?: number;
          total?: number;
          dispatched_at?: string | null;
          created_at?: string;
        }
      >;
      order_items: Table<
        OrderItem,
        {
          id?: string;
          order_id: string;
          medicine_id: string;
          medicine_name: string;
          quantity: number;
          unit_price: number;
          line_total: number;
        }
      >;
      invoices: Table<
        Invoice,
        {
          id?: string;
          order_id: string;
          invoice_number?: string;
          discount_amount?: number;
          discount_applied?: number;
          total_after_discount?: number;
          final_total?: number;
          pdf_url?: string | null;
          sent_at?: string | null;
          created_at?: string;
        }
      >;
      print_jobs: Table<
        PrintJob,
        {
          id?: string;
          order_id: string;
          status?: PrintJobStatus;
          created_at?: string;
          printed_at?: string | null;
        }
      >;
    };
    Views: {
      available_stock: View<AvailableStock>;
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
