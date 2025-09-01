import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PromotionalBanner {
  title: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
}

interface HeaderData {
  searchPlaceholder: string;
  languageDisplay: string;
  loginButtonText: string;
  showAdminLink: boolean;
  showLanguage: boolean;
}

interface BannerData {
  banner_text: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
}

export const useHeaderCMS = (mode: 'draft' | 'published' = 'published') => {
  const [headerData, setHeaderData] = useState<HeaderData>({
    searchPlaceholder: "O que você está procurando?",
    languageDisplay: "PT | BR", 
    loginButtonText: "Entrar",
    showAdminLink: true,
    showLanguage: true
  });

  const [banner, setBanner] = useState<PromotionalBanner | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHeaderData();
    loadBannerData();
  }, [mode]);

  const loadHeaderData = async () => {
    try {
      if (mode === 'draft') {
        // Load from site_content_new
        const { data, error } = await supabase
          .from('site_content_new')
          .select('*')
          .eq('section_key', 'header');

        if (error) throw error;

        if (data && data.length > 0) {
          const headerContent: Record<string, string> = {};
          data.forEach(item => {
            headerContent[item.field_key] = item.field_value || '';
          });

          setHeaderData({
            searchPlaceholder: headerContent.search_placeholder || "O que você está procurando?",
            languageDisplay: headerContent.language_display || "PT | BR",
            loginButtonText: headerContent.login_button_text || "Entrar",
            showAdminLink: headerContent.show_admin_link !== 'false',
            showLanguage: headerContent.show_language_selector !== 'false'
          });
        }
      } else {
        // Load from site_content (published)
        const { data, error } = await supabase
          .from('site_content')
          .select('*')
          .eq('section', 'header');

        if (error) throw error;

        if (data && data.length > 0) {
          const headerContent: Record<string, string> = {};
          data.forEach(item => {
            headerContent[item.field_key || item.key] = item.value;
          });

          setHeaderData({
            searchPlaceholder: headerContent.search_placeholder || "O que você está procurando?",
            languageDisplay: headerContent.language_display || "PT | BR", 
            loginButtonText: headerContent.login_button_text || "Entrar",
            showAdminLink: headerContent.show_admin_link !== 'false',
            showLanguage: headerContent.show_language_selector !== 'false'
          });
        }
      }
    } catch (error) {
      console.error('Error loading header data:', error);
    }
  };

  const loadBannerData = async () => {
    try {
      if (mode === 'draft') {
        // Load from site_content_new
        const { data, error } = await supabase
          .from('site_content_new')
          .select('*')
          .eq('section_key', 'promotional_banner');

        if (error) throw error;

        if (data && data.length > 0) {
          const bannerContent: Record<string, string> = {};
          data.forEach(item => {
            bannerContent[item.field_key] = item.field_value || '';
          });

          const isActive = bannerContent.is_active === 'true';
          if (isActive && bannerContent.banner_text) {
            setBanner({
              title: bannerContent.banner_text,
              background_color: bannerContent.background_color || '#000000',
              text_color: bannerContent.text_color || '#ffffff',
              is_active: true
            });
          } else {
            setBanner(null);
          }
        } else {
          setBanner(null);
        }
      } else {
        // Load from promotional_banners table (published)
        const { data, error } = await supabase
          .from('promotional_banners')
          .select('*')
          .eq('is_active', true)
          .order('sort_order')
          .limit(1);

        if (error) throw error;

        if (data && data.length > 0) {
          const bannerData = data[0];
          setBanner({
            title: bannerData.title,
            background_color: bannerData.background_color,
            text_color: bannerData.text_color,
            is_active: bannerData.is_active
          });
        } else {
          setBanner(null);
        }
      }
    } catch (error) {
      console.error('Error loading banner data:', error);
      setBanner(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    setLoading(true);
    loadHeaderData();
    loadBannerData();
  };

  return {
    headerData,
    banner,
    loading,
    refreshData
  };
};