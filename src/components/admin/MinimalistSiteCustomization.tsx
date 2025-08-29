import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Monitor, 
  Tablet, 
  Smartphone,
  ChevronDown,
  ChevronRight,
  Eye,
  Settings,
  Palette,
  Type,
  Image,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { RealSitePreview } from './RealSitePreview';
import { LiveSectionEditor } from './LiveSectionEditor';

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
      const { data: sectionsData, error: sectionsError } = await supabase
        .from('site_sections_new')
        .select('*')
        .order('sort_order');

      if (sectionsError) throw sectionsError;

      const sectionsWithContent = await Promise.all(
        (sectionsData || []).map(async (section) => {
          const { data: contentData } = await supabase
            .from('site_content_new')
            .select('*')
            .eq('section_key', section.section_key)
            .order('sort_order');

          return {
            ...section,
            content_fields: contentData || []
          };
        })
      );

      setSections(sectionsWithContent);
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
      const { error } = await supabase
        .from('site_content_new')
        .update({ field_value: value })
        .eq('section_key', sectionKey)
        .eq('field_key', fieldKey);

      if (error) throw error;

      // Update local state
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

      // Refresh preview
      setRefreshKey(prev => prev + 1);

      toast({
        title: "Conteúdo atualizado",
        description: "As alterações foram salvas e o preview foi atualizado.",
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
      case 'content': return Type;
      case 'styles': return Palette;
      default: return Settings;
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

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <div className={`${sidebarCollapsed ? 'w-16' : 'w-80'} border-r bg-card transition-all duration-300`}>
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              {!sidebarCollapsed && (
                <div>
                  <h3 className="font-semibold">Seções</h3>
                  <p className="text-sm text-muted-foreground">
                    {sections.length} seções disponíveis
                  </p>
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          
          <ScrollArea className="flex-1">
            <div className="p-2">
              {sections.map((section) => {
                const Icon = getSectionIcon(section.section_type);
                const isSelected = selectedSection?.id === section.id;
                
                return (
                  <div
                    key={section.id}
                    className={`
                      p-3 rounded-lg cursor-pointer transition-colors mb-2
                      ${isSelected ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted/50'}
                    `}
                    onClick={() => setSelectedSection(section)}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                      {!sidebarCollapsed && (
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate">{section.section_title}</p>
                            <Badge 
                              variant={section.is_active ? "default" : "secondary"}
                              className="ml-2 text-xs"
                            >
                              {section.is_active ? 'Ativo' : 'Inativo'}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {section.content_fields?.length || 0} campos
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Editor */}
          <div className="h-1/3 border-b bg-card">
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
            
            <ScrollArea className="h-[calc(100%-80px)]">
              <div className="p-4">
                {selectedSection ? (
                  <LiveSectionEditor
                    section={selectedSection}
                    onFieldUpdate={handleSectionUpdate}
                  />
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <Settings className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Nenhuma seção selecionada</h3>
                    <p className="text-muted-foreground">
                      Selecione uma seção no menu lateral para começar a personalizar seu site.
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Preview */}
          <div className="flex-1 bg-muted/30">
            <div className="p-4 border-b bg-card">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Preview em Tempo Real</h3>
                  <p className="text-sm text-muted-foreground">
                    Visualização ao vivo do seu site com as alterações aplicadas
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex border rounded-lg bg-background p-1">
                    <Button
                      variant={previewMode === 'desktop' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setPreviewMode('desktop')}
                      className="h-8 px-3"
                    >
                      <Monitor className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={previewMode === 'tablet' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setPreviewMode('tablet')}
                      className="h-8 px-3"
                    >
                      <Tablet className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={previewMode === 'mobile' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setPreviewMode('mobile')}
                      className="h-8 px-3"
                    >
                      <Smartphone className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <Badge variant="outline" className="text-xs">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                    Atualizado automaticamente
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="flex-1 p-4 overflow-auto">
              <div className={`mx-auto transition-all duration-300 ${getPreviewWidth()}`}>
                <RealSitePreview 
                  sections={sections}
                  selectedSection={selectedSection}
                  refreshKey={refreshKey}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};