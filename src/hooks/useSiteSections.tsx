import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
  parent_section?: string;
  created_at: string;
  updated_at: string;
}

interface UseSiteSectionsOptions {
  onContentChange?: () => void;
  enableRealTime?: boolean;
}

export const useSiteSections = (options: UseSiteSectionsOptions = {}) => {
  const { onContentChange, enableRealTime = true } = options;
  const [sections, setSections] = useState<SiteSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSections = async () => {
    try {
      const { data, error } = await supabase
        .from('site_sections')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) {
        throw error;
      }

      setSections(data || []);
      setError(null);
    } catch (error) {
      console.error('Error loading site sections:', error);
      setError(error instanceof Error ? error.message : 'Failed to load sections');
      toast({
        title: "Erro ao carregar seções",
        description: "Não foi possível carregar as seções do site",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  useEffect(() => {
    if (!enableRealTime) return;

    // Listen for real-time changes to site_sections
    const sectionsChannel = supabase
      .channel('site_sections_realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'site_sections'
      }, () => {
        loadSections();
        if (onContentChange) {
          onContentChange();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(sectionsChannel);
    };
  }, [enableRealTime, onContentChange]);

  return {
    sections,
    loading,
    error,
    refreshSections: loadSections
  };
};