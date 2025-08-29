import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ContentManagementLayout } from './ContentManagementLayout';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  parent_section: string | null;
  sort_order: number;
  is_active: boolean;
}

interface ContentField {
  id: string;
  section_id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_description: string | null;
  is_required: boolean;
  sort_order: number;
}

interface ContentData {
  id?: string;
  section_id: string;
  field_key: string;
  value: string;
  media_url?: string;
  alt_text?: string;
  link_url?: string;
  is_active: boolean;
}

export const ContentManagement = () => {
  const { toast } = useToast();
  const [sections, setSections] = useState<SiteSection[]>([]);
  const [fields, setFields] = useState<ContentField[]>([]);
  const [contentData, setContentData] = useState<ContentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);

      // Load sections
      const { data: sectionsData, error: sectionsError } = await supabase
        .from('site_sections')
        .select('*')
        .order('section_type, sort_order');

      if (sectionsError) throw sectionsError;

      // Load fields
      const { data: fieldsData, error: fieldsError } = await supabase
        .from('site_content_fields')
        .select('*')
        .order('sort_order');

      if (fieldsError) throw fieldsError;

      // Load existing content
      const { data: contentDataResult, error: contentError } = await supabase
        .from('site_content')
        .select('*');

      if (contentError) throw contentError;

      setSections(sectionsData || []);
      setFields(fieldsData || []);
      setContentData(contentDataResult || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getFieldContent = (sectionId: string, fieldKey: string) => {
    return contentData.find(content => 
      content.section_id === sectionId && content.field_key === fieldKey
    );
  };


  const handleSaveContent = async (sectionId: string, fieldKey: string, data: Partial<ContentData>) => {
    try {
      const existingContent = getFieldContent(sectionId, fieldKey);
      
      if (existingContent) {
        // Update existing content
        const { error } = await supabase
          .from('site_content')
          .update(data)
          .eq('id', existingContent.id);

        if (error) throw error;
      } else {
        // Insert new content
        const { error } = await supabase
          .from('site_content')
          .insert({
            section_id: sectionId,
            field_key: fieldKey,
            key: fieldKey, // Maintain backward compatibility
            section: 'content', // Maintain backward compatibility
            value: data.value || '',
            ...data
          });

        if (error) throw error;
      }

      toast({
        title: "Sucesso",
        description: "Conteúdo salvo com sucesso",
      });

      // Reload content data
      loadAllData();
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o conteúdo",
        variant: "destructive",
      });
    }
  };

  return (
    <ContentManagementLayout
      sections={sections}
      fields={fields}
      contentData={contentData}
      onSaveContent={handleSaveContent}
      loading={loading}
    />
  );
};