import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useContentSync } from './useContentSync';

interface CMSContentItem {
  field_key: string;
  value: string;
  media_url?: string;
  alt_text?: string;
  link_url?: string;
}

interface CMSSection {
  id: string;
  section_key: string;
  section_title: string;
  is_active: boolean;
  content: CMSContentItem[];
}

interface PromotionalBanner {
  id: string;
  title: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
  sort_order: number;
}

interface HeaderData {
  searchPlaceholder: string;
  languageDisplay: string;
  loginButtonText: string;
  showAdminLink: boolean;
  showLanguage: boolean;
}

/**
 * Hook centralizado para sincronizar dados CMS entre Homepage, Preview e Editor
 * Garante que todos os componentes usem exatamente a mesma fonte de dados
 */
export const useSyncedCMSContent = (sectionKey?: string) => {
  const [sections, setSections] = useState<CMSSection[]>([]);
  const [content, setContent] = useState<Record<string, string>>({});
  const [headerData, setHeaderData] = useState<HeaderData>({
    searchPlaceholder: 'Buscar produtos...',
    languageDisplay: 'PT',
    loginButtonText: 'Entrar', 
    showAdminLink: true,
    showLanguage: false
  });
  const [banner, setBanner] = useState<PromotionalBanner | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState(0);

  // Função para atualizar timestamp - força re-render em todos os componentes
  const triggerRefresh = useCallback(() => {
    setLastUpdate(Date.now());
  }, []);

  // Hook de sincronização em tempo real
  const { triggerSync } = useContentSync({
    enableRealTime: true,
    onContentChange: triggerRefresh
  });

  const loadAllContent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Carrega seções e conteúdo CMS
      let sectionsQuery = supabase
        .from('site_sections')
        .select(`
          id,
          section_key,
          section_title,
          is_active,
          site_content (
            field_key,
            value,
            media_url,
            alt_text,
            link_url,
            is_active
          )
        `)
        .eq('is_active', true)
        .order('sort_order');

      if (sectionKey) {
        sectionsQuery = sectionsQuery.eq('section_key', sectionKey);
      }

      // Carrega dados do header
      const headerQuery = supabase
        .from('site_content')
        .select('*')
        .in('key', ['search_placeholder', 'language_display', 'login_button_text', 'show_admin_link', 'show_language'])
        .eq('is_active', true);

      // Carrega banner promocional
      const bannerQuery = supabase
        .from('promotional_banners')
        .select('*')
        .eq('is_active', true)
        .order('sort_order')
        .limit(1);

      // Executa todas as queries em paralelo
      const [sectionsResult, headerResult, bannerResult] = await Promise.all([
        sectionsQuery,
        headerQuery,
        bannerQuery
      ]);

      if (sectionsResult.error) throw sectionsResult.error;
      if (headerResult.error) throw headerResult.error;
      if (bannerResult.error) throw bannerResult.error;

      // Processa seções
      const sectionsData = (sectionsResult.data || []).map(section => ({
        id: section.id,
        section_key: section.section_key,
        section_title: section.section_title,
        is_active: section.is_active,
        content: (section.site_content || [])
          .filter((item: any) => item.is_active)
          .map((item: any) => ({
            field_key: item.field_key,
            value: item.value,
            media_url: item.media_url,
            alt_text: item.alt_text,
            link_url: item.link_url
          }))
      }));

      setSections(sectionsData);

      // Cria objeto de conteúdo plano para acesso fácil
      const flatContent: Record<string, string> = {};
      sectionsData.forEach(section => {
        section.content.forEach(item => {
          flatContent[`${section.section_key}_${item.field_key}`] = item.value;
          if (sectionKey === section.section_key) {
            flatContent[item.field_key] = item.value;
          }
        });
      });
      setContent(flatContent);

      // Processa dados do header
      const headerContent = headerResult.data || [];
      const newHeaderData: HeaderData = {
        searchPlaceholder: headerContent.find(h => h.key === 'search_placeholder')?.value || 'Buscar produtos...',
        languageDisplay: headerContent.find(h => h.key === 'language_display')?.value || 'PT',
        loginButtonText: headerContent.find(h => h.key === 'login_button_text')?.value || 'Entrar',
        showAdminLink: headerContent.find(h => h.key === 'show_admin_link')?.value === 'true',
        showLanguage: headerContent.find(h => h.key === 'show_language')?.value === 'true'
      };
      setHeaderData(newHeaderData);

      // Processa banner
      const bannerData = bannerResult.data?.[0];
      setBanner(bannerData || null);

    } catch (err) {
      console.error('Error loading synced CMS content:', err);
      setError(err instanceof Error ? err.message : 'Failed to load content');
    } finally {
      setLoading(false);
    }
  }, [sectionKey]);

  useEffect(() => {
    loadAllContent();
  }, [loadAllContent, lastUpdate]);

  // Funções de conveniência
  const getContent = useCallback((key: string, defaultValue = '') => {
    return content[key] || defaultValue;
  }, [content]);

  const getSectionContent = useCallback((sectionKey: string, fieldKey: string, defaultValue = '') => {
    return content[`${sectionKey}_${fieldKey}`] || defaultValue;
  }, [content]);

  const refreshContent = useCallback(() => {
    triggerRefresh();
  }, [triggerRefresh]);

  return {
    sections,
    content,
    headerData,
    banner,
    loading,
    error,
    getContent,
    getSectionContent,
    refreshContent,
    lastUpdate // Para componentes que precisam detectar mudanças
  };
};