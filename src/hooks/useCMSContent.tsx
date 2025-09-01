import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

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

export const useCMSContent = (sectionKey?: string) => {
  const [sections, setSections] = useState<CMSSection[]>([]);
  const [content, setContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  useEffect(() => {
    loadContent();
  }, [sectionKey, lastUpdate]);

  // Real-time sync setup
  useEffect(() => {
    // Listen for real-time changes to site_content
    const contentChannel = supabase
      .channel('cms_content_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_content'
      }, () => {
        setLastUpdate(Date.now());
      })
      .subscribe();

    // Listen for changes to site_sections
    const sectionsChannel = supabase
      .channel('cms_sections_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_sections'
      }, () => {
        setLastUpdate(Date.now());
      })
      .subscribe();

    return () => {
      supabase.removeChannel(contentChannel);
      supabase.removeChannel(sectionsChannel);
    };
  }, []);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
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
        query = query.eq('section_key', sectionKey);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      const sectionsData = (data || []).map(section => ({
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

      // Create a flat content object for easy access
      const flatContent: Record<string, string> = {};
      sectionsData.forEach(section => {
        section.content.forEach(item => {
          flatContent[`${section.section_key}_${item.field_key}`] = item.value;
          // Also create section-less keys for backward compatibility
          if (sectionKey === section.section_key) {
            flatContent[item.field_key] = item.value;
          }
        });
      });
      setContent(flatContent);

    } catch (err) {
      console.error('Error loading CMS content:', err);
      setError(err instanceof Error ? err.message : 'Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const getContent = (key: string, defaultValue = '') => {
    return content[key] || defaultValue;
  };

  const getSectionContent = (sectionKey: string, fieldKey: string, defaultValue = '') => {
    return content[`${sectionKey}_${fieldKey}`] || defaultValue;
  };

  const refreshContent = () => {
    loadContent();
  };

  return {
    sections,
    content,
    loading,
    error,
    getContent,
    getSectionContent,
    refreshContent
  };
};