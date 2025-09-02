import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useContentSync } from '@/hooks/useContentSync';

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

// Simplified - no more dual mode, always published
export const useHeaderCMS = () => {
  const [headerData, setHeaderData] = useState<HeaderData>({
    searchPlaceholder: "O que você está procurando?",
    languageDisplay: "PT | BR", 
    loginButtonText: "Entrar",
    showAdminLink: true,
    showLanguage: true
  });

  const [banner, setBanner] = useState<PromotionalBanner | null>(null);
  const [loading, setLoading] = useState(true);

  // Add real-time sync with debounced reload
  const { triggerSync } = useContentSync({
    onContentChange: () => {
      console.log('Header content changed, reloading...');
      // Add small delay to batch multiple changes
      setTimeout(() => {
        loadHeaderData();
        loadBannerData();
      }, 100);
    }
  });

  useEffect(() => {
    loadHeaderData();
    loadBannerData();
  }, []);

  // Listen for real-time changes
  useEffect(() => {
    const bannersChannel = supabase
      .channel('promotional_banners_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'promotional_banners'
      }, () => {
        console.log('Banner changed via real-time');
        loadBannerData();
      })
      .subscribe();

    // Listen for site_content changes (header settings)
    const contentChannel = supabase
      .channel('header_content_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_content',
        filter: 'section=eq.header'
      }, () => {
        console.log('Header content changed via real-time');
        loadHeaderData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(bannersChannel);
      supabase.removeChannel(contentChannel);
    };
  }, []);

  const loadHeaderData = async () => {
    try {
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
    } catch (error) {
      console.error('Error loading header data:', error);
    }
  };

  const loadBannerData = async () => {
    try {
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