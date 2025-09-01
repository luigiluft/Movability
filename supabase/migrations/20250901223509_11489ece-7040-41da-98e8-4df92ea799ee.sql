-- CRITICAL SECURITY FIX: Secure exposed customer data and admin credentials
-- Phase 1: Implement proper RLS policies for sensitive tables

-- 1. Create app_role enum for role-based access control
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- 2. Add role column to profiles table for admin identification
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role public.app_role DEFAULT 'user';

-- 3. Create security definer function to check admin role (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE profiles.user_id = is_admin.user_id 
    AND profiles.role = 'admin'
  );
$$;

-- 4. CRITICAL: Remove public access from shopify_orders table
DROP POLICY IF EXISTS "Admin can view all orders" ON public.shopify_orders;
DROP POLICY IF EXISTS "Admin can manage orders" ON public.shopify_orders;

CREATE POLICY "Only admins can view shopify orders"
ON public.shopify_orders
FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE POLICY "Only admins can manage shopify orders" 
ON public.shopify_orders
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 5. CRITICAL: Remove public access from admin_users table  
DROP POLICY IF EXISTS "Admin can manage admin users" ON public.admin_users;

CREATE POLICY "Only admins can view admin users"
ON public.admin_users
FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE POLICY "Only admins can manage admin users"
ON public.admin_users
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 6. CRITICAL: Remove public access from shopify_config table
DROP POLICY IF EXISTS "Shopify config is viewable by everyone" ON public.shopify_config;
DROP POLICY IF EXISTS "Admin can manage shopify config" ON public.shopify_config;

CREATE POLICY "Only admins can view shopify config"
ON public.shopify_config  
FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE POLICY "Only admins can manage shopify config"
ON public.shopify_config
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 7. Update other sensitive admin-only tables
DROP POLICY IF EXISTS "Admin can manage site content" ON public.site_content;
CREATE POLICY "Only authenticated admins can manage site content"
ON public.site_content
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can manage site sections" ON public.site_sections;
CREATE POLICY "Only authenticated admins can manage site sections"
ON public.site_sections
FOR ALL  
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Keep public read access for site content and sections (needed for public site)
CREATE POLICY "Site content is publicly viewable"
ON public.site_content
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Site sections are publicly viewable" 
ON public.site_sections
FOR SELECT
TO anon, authenticated
USING (true);

-- Update remaining admin-only tables
DROP POLICY IF EXISTS "Admin can manage brands" ON public.brand_management;
CREATE POLICY "Only authenticated admins can manage brands"
ON public.brand_management
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can manage collections" ON public.collections;
CREATE POLICY "Only authenticated admins can manage collections"
ON public.collections
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can manage featured sections" ON public.featured_sections;
CREATE POLICY "Only authenticated admins can manage featured sections"
ON public.featured_sections
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can manage hero slides" ON public.hero_slides;
CREATE POLICY "Only authenticated admins can manage hero slides"
ON public.hero_slides
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());