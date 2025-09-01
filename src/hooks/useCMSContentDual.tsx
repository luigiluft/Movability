import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface CMSContentItem {
  field_key: string;
  field_value: string;
  field_label: string;
  field_type: string;
  section_key: string;
  is_required: boolean;
}

export interface CMSSection {
  id: string;
  section_key: string;
  section_title: string;
  is_active: boolean;
  content: CMSContentItem[];
}

// Simplified - no more dual mode, always published
export const useCMSContentDual = (sectionKey?: string) => {
  const [sections, setSections] = useState<CMSSection[]>([]);
  const [content, setContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

  useEffect(() => {
    loadContent();
  }, [sectionKey, lastUpdate]);

  const loadContent = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load from site_sections + site_content (published tables only)  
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
            field_value: item.value,
            field_label: item.field_key,
            field_type: 'text',
            section_key: section.section_key,
            is_required: false
          }))
      }));

      setSections(sectionsData);

      // Create flat content object
      const flatContent: Record<string, string> = {};
      sectionsData.forEach(section => {
        section.content.forEach(item => {
          flatContent[`${section.section_key}_${item.field_key}`] = item.field_value;
          if (sectionKey === section.section_key) {
            flatContent[item.field_key] = item.field_value;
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

  const refreshContent = async () => {
    setLastUpdate(Date.now());
    await loadContent();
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