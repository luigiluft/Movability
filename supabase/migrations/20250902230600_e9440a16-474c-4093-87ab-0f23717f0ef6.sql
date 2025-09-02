-- Tabela para configuração do Tidio
CREATE TABLE public.tidio_config (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  api_token text,
  webhook_url text,
  public_key text NOT NULL,
  project_name text,
  is_active boolean NOT NULL DEFAULT true,
  sync_enabled boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Tabela para conversas do Tidio
CREATE TABLE public.tidio_conversations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tidio_conversation_id text UNIQUE NOT NULL,
  visitor_id text,
  visitor_email text,
  visitor_name text,
  visitor_phone text,
  status text NOT NULL DEFAULT 'active', -- active, resolved, waiting, closed
  agent_name text,
  agent_email text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  last_message_at timestamp with time zone,
  messages jsonb DEFAULT '[]'::jsonb,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  tags text[],
  custom_properties jsonb DEFAULT '{}'::jsonb
);

-- Tabela para contatos/visitantes do Tidio
CREATE TABLE public.tidio_contacts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tidio_contact_id text UNIQUE NOT NULL,
  email text,
  name text,
  phone text,
  city text,
  country text,
  first_visit timestamp with time zone,
  last_visit timestamp with time zone,
  page_views integer DEFAULT 0,
  is_return_visitor boolean DEFAULT false,
  custom_properties jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Tabela para métricas diárias do atendimento
CREATE TABLE public.tidio_analytics (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL,
  total_conversations integer DEFAULT 0,
  new_conversations integer DEFAULT 0,
  resolved_conversations integer DEFAULT 0,
  avg_response_time_minutes numeric,
  avg_resolution_time_hours numeric,
  satisfaction_rating numeric,
  total_messages integer DEFAULT 0,
  unique_visitors integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(date)
);

-- Enable RLS
ALTER TABLE public.tidio_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tidio_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tidio_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tidio_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies - apenas admins podem ver e gerenciar dados do Tidio
CREATE POLICY "Only admins can manage tidio config" 
ON public.tidio_config 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Only admins can view tidio conversations" 
ON public.tidio_conversations 
FOR SELECT 
USING (is_admin());

CREATE POLICY "Only admins can manage tidio conversations" 
ON public.tidio_conversations 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Only admins can view tidio contacts" 
ON public.tidio_contacts 
FOR SELECT 
USING (is_admin());

CREATE POLICY "Only admins can manage tidio contacts" 
ON public.tidio_contacts 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Only admins can view tidio analytics" 
ON public.tidio_analytics 
FOR SELECT 
USING (is_admin());

CREATE POLICY "Only admins can manage tidio analytics" 
ON public.tidio_analytics 
FOR ALL 
USING (is_admin())
WITH CHECK (is_admin());

-- Triggers para updated_at
CREATE TRIGGER update_tidio_config_updated_at
BEFORE UPDATE ON public.tidio_config
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tidio_conversations_updated_at
BEFORE UPDATE ON public.tidio_conversations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tidio_contacts_updated_at
BEFORE UPDATE ON public.tidio_contacts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tidio_analytics_updated_at
BEFORE UPDATE ON public.tidio_analytics
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir configuração inicial do Tidio baseada no script já existente
INSERT INTO public.tidio_config (public_key, project_name, is_active)
VALUES ('fbyoqt8annmcw34tpump85ajwlw8q9yz', 'Loja de Bicicletas', true)
ON CONFLICT DO NOTHING;