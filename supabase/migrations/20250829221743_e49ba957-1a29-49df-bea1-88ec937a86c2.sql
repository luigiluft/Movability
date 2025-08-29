-- Add visual customization fields to featured_sections table
ALTER TABLE featured_sections 
ADD COLUMN visual_theme text DEFAULT 'light',
ADD COLUMN layout_style text DEFAULT 'grid-3x3',
ADD COLUMN accent_color text DEFAULT '#6BA14A',
ADD COLUMN spacing text DEFAULT 'normal',
ADD COLUMN show_prices boolean DEFAULT true,
ADD COLUMN show_discount boolean DEFAULT true;