-- Add standardized fields to site_content table for product sections
ALTER TABLE site_content 
ADD COLUMN IF NOT EXISTS collection_id uuid REFERENCES collections(id),
ADD COLUMN IF NOT EXISTS products_limit integer DEFAULT 6,
ADD COLUMN IF NOT EXISTS sort_order_setting text DEFAULT 'featured',
ADD COLUMN IF NOT EXISTS layout_style text DEFAULT 'grid-3',
ADD COLUMN IF NOT EXISTS show_prices boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS show_discount boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS show_add_to_cart boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS show_quick_view boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS button_text text,
ADD COLUMN IF NOT EXISTS button_link text;

-- Add fields for navigation menu section
ALTER TABLE site_content
ADD COLUMN IF NOT EXISTS selected_collections text[], -- Array of collection IDs
ADD COLUMN IF NOT EXISTS display_style text DEFAULT 'horizontal',
ADD COLUMN IF NOT EXISTS max_visible_items integer DEFAULT 6,
ADD COLUMN IF NOT EXISTS show_icons boolean DEFAULT true;

-- Create section presets table
CREATE TABLE IF NOT EXISTS section_presets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  preset_name text NOT NULL,
  preset_type text NOT NULL,
  section_title text NOT NULL,
  section_key text NOT NULL,
  fields jsonb NOT NULL DEFAULT '[]',
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on section_presets
ALTER TABLE section_presets ENABLE ROW LEVEL SECURITY;

-- Create policies for section_presets
CREATE POLICY "Presets are viewable by everyone" ON section_presets FOR SELECT USING (true);
CREATE POLICY "Admin can manage presets" ON section_presets FOR ALL USING (true);

-- Insert standard presets
INSERT INTO section_presets (preset_name, preset_type, section_title, section_key, fields) VALUES
('Seção de Produtos', 'products', 'Nova Seção de Produtos', 'products_section', '[
  {"field_key": "title", "field_type": "text", "field_label": "Título da Seção", "is_required": true},
  {"field_key": "collection_id", "field_type": "select", "field_label": "Coleção", "is_required": true},
  {"field_key": "products_limit", "field_type": "select", "field_label": "Quantidade de Produtos", "is_required": true, "options": ["4", "6", "8", "12", "16"]},
  {"field_key": "layout_style", "field_type": "select", "field_label": "Layout", "is_required": true, "options": ["grid-2", "grid-3", "grid-4", "carousel"]},
  {"field_key": "button_text", "field_type": "text", "field_label": "Texto do Botão"},
  {"field_key": "button_link", "field_type": "text", "field_label": "Link do Botão"},
  {"field_key": "show_prices", "field_type": "boolean", "field_label": "Mostrar Preços"},
  {"field_key": "show_discount", "field_type": "boolean", "field_label": "Mostrar Desconto"}
]'),
('Newsletter', 'newsletter', 'Newsletter', 'newsletter_section', '[
  {"field_key": "title", "field_type": "text", "field_label": "Título", "is_required": true},
  {"field_key": "description", "field_type": "textarea", "field_label": "Descrição"},
  {"field_key": "placeholder", "field_type": "text", "field_label": "Placeholder do Email"},
  {"field_key": "button_text", "field_type": "text", "field_label": "Texto do Botão"}
]'),
('Menu de Navegação', 'navigation', 'Menu de Navegação', 'navigation_menu', '[
  {"field_key": "selected_collections", "field_type": "multiselect", "field_label": "Coleções Selecionadas"},
  {"field_key": "display_style", "field_type": "select", "field_label": "Estilo", "options": ["horizontal", "dropdown", "mega-menu"]},
  {"field_key": "max_visible_items", "field_type": "number", "field_label": "Máximo de Itens Visíveis"},
  {"field_key": "show_icons", "field_type": "boolean", "field_label": "Mostrar Ícones"}
]'),
('Marcas', 'brands', 'Marcas Parceiras', 'brands_section', '[
  {"field_key": "title", "field_type": "text", "field_label": "Título", "is_required": true},
  {"field_key": "subtitle", "field_type": "text", "field_label": "Subtítulo"},
  {"field_key": "layout_style", "field_type": "select", "field_label": "Layout", "options": ["grid", "carousel", "list"]},
  {"field_key": "show_logos", "field_type": "boolean", "field_label": "Mostrar Logos"}
]');

-- Create update trigger
CREATE TRIGGER update_section_presets_updated_at
  BEFORE UPDATE ON section_presets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();