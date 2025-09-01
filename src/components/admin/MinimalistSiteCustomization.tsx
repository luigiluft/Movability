import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Monitor, 
  Tablet, 
  Smartphone,
  Settings,
  RefreshCw,
  ExternalLink,
  Type,
  Image,
  Building2,
  Quote,
  Mail,
  MapPin
} from 'lucide-react';
import { RealSitePreview } from './RealSitePreview';
import { LiveSectionEditor } from './LiveSectionEditor';
import { SectionManager } from './SectionManager';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
  content_fields?: ContentField[];
}

interface ContentField {
  id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_value: string;
  field_description?: string;
  is_required: boolean;
  sort_order: number;
}

export const MinimalistSiteCustomization = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<SiteSection[]>([]);
  const [selectedSection, setSelectedSection] = useState<SiteSection | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    loadSections();
  }, []);

  const loadSections = async () => {
    setLoading(true);
    try {
      // Load sections with their content fields using proper JOIN
      const { data: sectionsData, error: sectionsError } = await supabase
        .from('site_sections')
        .select(`
          *,
          content_fields:site_content_fields(
            id,
            field_key,
            field_type,
            field_label,
            field_description,
            is_required,
            sort_order
          )
        `)
        .order('sort_order');

      if (sectionsError) throw sectionsError;

      // Load content values for each section
      const sectionsWithContent = await Promise.all(
        (sectionsData || []).map(async (section) => {
          const { data: contentData } = await supabase
            .from('site_content')
            .select('*')
            .eq('section', section.section_key)
            .order('key');

          // Map content fields with their values
          const fieldsWithValues = (section.content_fields || []).map(field => ({
            ...field,
            field_value: contentData?.find(content => content.field_key === field.field_key)?.value || ''
          }));

          return {
            ...section,
            content_fields: fieldsWithValues
          };
        })
      );

      // Filter sections to only show those with editable fields or specialized editors
      const editableSections = sectionsWithContent.filter(section => {
        const hasContentFields = section.content_fields && section.content_fields.length > 0;
        const hasSpecializedEditor = [
          'promotional_banner',
          'header', 
          'navigation_menu',
          'hero',
          'most_requested',
          'seminovas',
          'top_brands',
          'testimonial',
          'affiliates',
          'newsletter',
          'footer'
        ].includes(section.section_key);
        
        return hasContentFields || hasSpecializedEditor;
      });

      setSections(editableSections);
    } catch (error) {
      console.error('Error loading sections:', error);
      toast({
        title: 'Erro ao carregar seções',
        description: 'Não foi possível carregar as seções do site.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSectionUpdate = async (sectionKey: string, fieldKey: string, value: string) => {
    try {
      // Save directly to published site_content
      const { error } = await supabase
        .from('site_content')
        .upsert({
          key: `${sectionKey}_${fieldKey}`,
          value: value,
          field_key: fieldKey,
          section: sectionKey,
          is_active: true
        }, { 
          onConflict: 'key'
        });

      if (error) throw error;

      // Update local state immediately
      setSections(prev => prev.map(section => {
        if (section.section_key === sectionKey) {
          return {
            ...section,
            content_fields: section.content_fields?.map(field => 
              field.field_key === fieldKey ? { ...field, field_value: value } : field
            )
          };
        }
        return section;
      }));

      // Trigger preview refresh with slight delay to ensure content sync
      setTimeout(() => {
        setRefreshKey(prev => prev + 1);
      }, 100);

      toast({
        title: "✓ Publicado",
        description: "Alteração salva e ao vivo no site.",
      });
    } catch (error) {
      console.error('Error updating section:', error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    }
  };

  const refreshPreview = () => {
    setRefreshKey(prev => prev + 1);
  };

  const openSite = () => {
    window.open('/', '_blank');
  };

  const getSectionIcon = (sectionType: string) => {
    switch (sectionType) {
      case 'hero': return Image;
      case 'products': return Settings;
      case 'brands': return Building2;
      case 'testimonial': return Quote;
      case 'newsletter': return Mail;
      case 'footer': return MapPin;
      case 'content': return Type;
      default: return Type;
    }
  };

  const getPreviewWidth = () => {
    switch (previewMode) {
      case 'mobile': return 'max-w-sm';
      case 'tablet': return 'max-w-2xl';
      default: return 'w-full';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-2xl font-semibold">Personalização do Site</h1>
            <p className="text-sm text-muted-foreground">
              Edite o conteúdo e veja as alterações em tempo real
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={refreshPreview}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar Preview
            </Button>
            <Button variant="outline" size="sm" onClick={openSite}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Abrir Site
            </Button>
          </div>
        </div>
      </div>

      {/* Editor Area - Fixed height for sidebar + editor */}
      <div className="flex h-[600px] border-b">
        {/* Section Manager Sidebar */}
        <SectionManager
          sections={sections}
          selectedSection={selectedSection}
          onSectionSelect={setSelectedSection}
          onSectionsUpdate={loadSections}
          sidebarCollapsed={sidebarCollapsed}
          onSidebarToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Editor Content */}
        <div className="flex-1 bg-card border-l">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  {selectedSection ? selectedSection.section_title : 'Selecione uma seção'}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {selectedSection 
                    ? `Edite os campos da seção ${selectedSection.section_title.toLowerCase()}`
                    : 'Escolha uma seção no menu lateral para começar a editar'
                  }
                </p>
              </div>
              {selectedSection && (
                <Badge variant={selectedSection.is_active ? "default" : "secondary"}>
                  {selectedSection.is_active ? 'Seção Ativa' : 'Seção Inativa'}
                </Badge>
              )}
            </div>
          </div>
          
          <ScrollArea className="h-[540px]">
            <div className="p-4">
              {selectedSection ? (
                <LiveSectionEditor
                  section={selectedSection}
                  onFieldUpdate={handleSectionUpdate}
                />
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Settings className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-base font-semibold mb-2">Nenhuma seção selecionada</h3>
                  <p className="text-sm text-muted-foreground">
                    Selecione uma seção no menu lateral para começar a personalizar.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* Preview Area - Independent full-width section */}
      <div className="h-[calc(5*(100vh-680px))] bg-muted/30">
        <div className="p-4 border-b bg-card">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Preview em Tempo Real</h3>
              <p className="text-xs text-muted-foreground">
                Visualização ao vivo do seu site
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex border rounded-lg bg-background p-1">
                <Button
                  variant={previewMode === 'desktop' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setPreviewMode('desktop')}
                  className="h-7 px-2"
                >
                  <Monitor className="w-3 h-3" />
                </Button>
                <Button
                  variant={previewMode === 'tablet' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setPreviewMode('tablet')}
                  className="h-7 px-2"
                >
                  <Tablet className="w-3 h-3" />
                </Button>
                <Button
                  variant={previewMode === 'mobile' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setPreviewMode('mobile')}
                  className="h-7 px-2"
                >
                  <Smartphone className="w-3 h-3" />
                </Button>
              </div>
              
              <Badge variant="outline" className="text-xs">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                Atualizado
              </Badge>
            </div>
          </div>
        </div>
        
        {/* Preview Container - Full remaining height and width */}
        <div className="h-[calc(100%-70px)] overflow-auto">
          <div className="h-full p-4">
            <div className={`h-full mx-auto transition-all duration-300 ${getPreviewWidth()}`}>
              <div className="h-full overflow-auto rounded-lg border bg-background">
            <RealSitePreview
              sections={sections}
              selectedSection={selectedSection}
              refreshKey={refreshKey}
              previewMode={previewMode}
            />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};