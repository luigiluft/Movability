-- Create table to store Shopify order data
CREATE TABLE public.shopify_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shopify_order_id TEXT NOT NULL UNIQUE,
  order_number TEXT,
  email TEXT NOT NULL,
  customer_name TEXT,
  phone TEXT,
  total_price NUMERIC,
  currency TEXT DEFAULT 'BRL',
  financial_status TEXT,
  fulfillment_status TEXT,
  line_items JSONB,
  shipping_address JSONB,
  billing_address JSONB,
  customer_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.shopify_orders ENABLE ROW LEVEL SECURITY;

-- Admin can view all orders
CREATE POLICY "Admin can view all orders"
ON public.shopify_orders
FOR SELECT
USING (true);

-- Admin can manage orders
CREATE POLICY "Admin can manage orders"
ON public.shopify_orders
FOR ALL
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_shopify_orders_updated_at
BEFORE UPDATE ON public.shopify_orders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better performance
CREATE INDEX idx_shopify_orders_shopify_id ON public.shopify_orders(shopify_order_id);
CREATE INDEX idx_shopify_orders_email ON public.shopify_orders(email);
CREATE INDEX idx_shopify_orders_created_at ON public.shopify_orders(created_at DESC);