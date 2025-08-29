import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  Layout, 
  ChevronDown, 
  ChevronRight, 
  Edit3, 
  Image as ImageIcon, 
  Type, 
  Palette, 
  Link as LinkIcon, 
  Globe,
  Menu,
  Home,
  FileText,
  Sparkles,
  Settings,
  Eye,
  EyeOff,
  Save,
  X
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ContentEditor } from './ContentEditor';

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
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['header', 'hero', 'footer']));
  const [editingSection, setEditingSection] = useState<string | null>(null);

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

  const toggleSection = (sectionKey: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionKey)) {
      newExpanded.delete(sectionKey);
    } else {
      newExpanded.add(sectionKey);
    }
    setExpandedSections(newExpanded);
  };

  const getSectionIcon = (sectionType: string) => {
    switch (sectionType) {
      case 'header': return Menu;
      case 'hero': return Sparkles;
      case 'footer': return FileText;
      case 'content': return Home;
      default: return Layout;
    }
  };

  const getFieldIcon = (fieldType: string) => {
    switch (fieldType) {
      case 'text':
      case 'textarea': return Type;
      case 'image': return ImageIcon;
      case 'color': return Palette;
      case 'url': return LinkIcon;
      default: return Settings;
    }
  };

  const groupSectionsByParent = () => {
    const grouped: { [key: string]: SiteSection[] } = {};
    const parents: SiteSection[] = [];

    sections.forEach(section => {
      if (!section.parent_section) {
        parents.push(section);
        grouped[section.section_key] = sections.filter(s => s.parent_section === section.section_key);
      }
    });

    return { parents, grouped };
  };

  const getSectionFields = (sectionId: string) => {
    return fields.filter(field => field.section_id === sectionId);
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

  const { parents, grouped } = groupSectionsByParent();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Gerenciamento de Conteúdo</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Edite todas as seções e conteúdos do seu site
          </p>
        </div>
      </div>

      {/* Content Sections */}
      <div className="space-y-4">
        {parents.map(parentSection => {
          const SectionIcon = getSectionIcon(parentSection.section_type);
          const isExpanded = expandedSections.has(parentSection.section_key);
          const childSections = grouped[parentSection.section_key] || [];

          return (
            <Card key={parentSection.id} className="overflow-hidden">
              <Collapsible open={isExpanded} onOpenChange={() => toggleSection(parentSection.section_key)}>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <SectionIcon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{parentSection.section_title}</CardTitle>
                          <CardDescription className="text-sm">
                            {childSections.length} subseção{childSections.length !== 1 ? 'ões' : ''} editável{childSections.length !== 1 ? 'eis' : ''}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={parentSection.is_active ? 'default' : 'secondary'}>
                          {parentSection.is_active ? (
                            <>
                              <Eye className="w-3 h-3 mr-1" />
                              Ativo
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3 mr-1" />
                              Inativo
                            </>
                          )}
                        </Badge>
                        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <Separator className="mb-4" />
                    
                    <div className="space-y-3">
                      {childSections.map(section => {
                        const sectionFields = getSectionFields(section.id);
                        const isEditing = editingSection === section.id;

                        return (
                          <div key={section.id} className="border rounded-lg p-4 bg-card">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium">{section.section_title}</h4>
                                <Badge variant="outline" className="text-xs">
                                  {sectionFields.length} campo{sectionFields.length !== 1 ? 's' : ''}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant={isEditing ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => setEditingSection(isEditing ? null : section.id)}
                                >
                                  {isEditing ? (
                                    <>
                                      <X className="w-3 h-3 mr-1" />
                                      Fechar
                                    </>
                                  ) : (
                                    <>
                                      <Edit3 className="w-3 h-3 mr-1" />
                                      Editar
                                    </>
                                  )}
                                </Button>
                              </div>
                            </div>

                            {isEditing && (
                              <ContentEditor
                                section={section}
                                fields={sectionFields}
                                contentData={contentData}
                                onSave={handleSaveContent}
                                onClose={() => setEditingSection(null)}
                              />
                            )}

                            {!isEditing && sectionFields.length > 0 && (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {sectionFields.map(field => {
                                  const FieldIcon = getFieldIcon(field.field_type);
                                  const content = getFieldContent(section.id, field.field_key);
                                  
                                  return (
                                    <div key={field.id} className="p-3 bg-muted/20 rounded-md">
                                      <div className="flex items-center gap-2 mb-1">
                                        <FieldIcon className="w-3 h-3 text-muted-foreground" />
                                        <span className="text-xs font-medium">{field.field_label}</span>
                                        {field.is_required && (
                                          <span className="text-red-500 text-xs">*</span>
                                        )}
                                      </div>
                                      <div className="text-xs text-muted-foreground truncate">
                                        {content?.value || content?.media_url || 'Não definido'}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}
      </div>
    </div>
  );
};