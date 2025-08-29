import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Eye, 
  Save, 
  Settings, 
  Type, 
  Image, 
  Users, 
  MessageSquare, 
  Mail, 
  Footprints, 
  MoveUp, 
  MoveDown, 
  ChevronRight, 
  RefreshCw,
  ArrowLeft,
  Megaphone,
  Sparkles,
  FileText,
  Home,
  Monitor,
  Tablet,
  Smartphone
} from 'lucide-react';
import { SectionEditor } from './SectionEditor';
import { SectionPreview } from './SectionPreview';
import { BrandManagement } from './BrandManagement';
import { BannerEditor } from './BannerEditor';
import { HeroSlideEditor } from './HeroSlideEditor';
import { ContentEditor } from './ContentEditor';
import { BannerPreview } from './BannerPreview';
import { HeroSlidePreview } from './HeroSlidePreview';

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

// Update ContentField interface to match the old ContentEditor requirements  
interface ContentEditorField {
  id: string;
  section_id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_description: string | null;
  is_required: boolean;
  sort_order: number;
}

interface ContentEditorData {
  id?: string;
  section_id: string;
  field_key: string;
  value: string;
  media_url?: string;
  alt_text?: string;
  link_url?: string;
  is_active: boolean;
}

interface ContentData {
  id?: string;
  section_key: string;
  field_key: string;
  field_value: string;
  media_url?: string;
  alt_text?: string;
  link_url?: string;
  is_active: boolean;
}

// Import the new component
import { MinimalistSiteCustomization } from './MinimalistSiteCustomization';

export const SiteCustomization = () => {
  // Import and use the new minimalist component
  return <MinimalistSiteCustomization />;
};

// Keep the old component as backup (commented out)
const SiteCustomizationOld = () => {
  console.log('SiteCustomization component rendering - NEW VERSION WITHOUT TABS'); // Debug log to verify version
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<SiteSection[]>([]);
  const [selectedSection, setSelectedSection] = useState<SiteSection | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [editMode, setEditMode] = useState<'content' | 'banner' | 'hero' | null>(null);
  const [contentData, setContentData] = useState<ContentData[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Convert new format to legacy format for ContentEditor compatibility
  const convertToLegacyFormat = (section: SiteSection): { 
    section: any,
    fields: ContentEditorField[], 
    contentData: ContentEditorData[] 
  } => {
    const legacySection = {
      ...section,
      parent_section: null, // Add required field
    };
    
    const legacyFields: ContentEditorField[] = (section.content_fields || []).map(field => ({
      id: field.id || '',
      section_id: section.id,
      field_key: field.field_key,
      field_type: field.field_type,
      field_label: field.field_label,
      field_description: field.field_description || null,
      is_required: field.is_required,
      sort_order: field.sort_order
    }));

    const legacyContentData: ContentEditorData[] = (section.content_fields || []).map(field => ({
      id: field.id,
      section_id: section.id,
      field_key: field.field_key,
      value: field.field_value,
      is_active: true
    }));

    return { section: legacySection, fields: legacyFields, contentData: legacyContentData };
  };

  useEffect(() => {
    loadSections();
  }, []);

  const loadSections = async () => {
    setLoading(true);
    try {
      // Load sections
      const { data: sectionsData, error: sectionsError } = await supabase
        .from('site_sections_new')
        .select('*')
        .order('sort_order');

      if (sectionsError) throw sectionsError;

      // Load content fields for each section from new unified table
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
      
      // Also save content data for other uses - map to ContentData interface
      const allContentData: ContentData[] = (sectionsData || []).flatMap(section => 
        (sectionsWithContent.find(s => s.section_key === section.section_key)?.content_fields || []).map(field => ({
          id: field.id,
          section_key: field.section_key || section.section_key,
          field_key: field.field_key,
          field_value: field.field_value,
          is_active: true // Default to active since it's required
        }))
      );
      setContentData(allContentData);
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

  const getSectionIcon = (sectionType: string) => {
    switch (sectionType) {
      case 'hero': return Image;
      case 'brands': return Users;
      case 'testimonial': return MessageSquare;
      case 'newsletter': return Mail;
      case 'footer': return Footprints;
      case 'products': return Settings;
      case 'content': return Type;
      default: return Settings;
    }
  };

  const getSectionStatus = (section: SiteSection) => {
    const filledFields = section.content_fields?.filter(field => field.field_value && field.field_value.trim() !== '').length || 0;
    const totalFields = section.content_fields?.length || 0;
    
    if (!section.is_active) return { status: 'inactive', color: 'secondary', text: 'Inativo' };
    if (filledFields === 0) return { status: 'empty', color: 'destructive', text: 'Vazio' };
    if (filledFields === totalFields) return { status: 'complete', color: 'default', text: 'Completo' };
    return { status: 'partial', color: 'warning', text: 'Parcial' };
  };

  const moveSectionUp = async (index: number) => {
    if (index === 0) return;
    
    const newSections = [...sections];
    [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];
    
    // Update sort orders
    const updatedSections = newSections.map((section, idx) => ({
      ...section,
      sort_order: idx + 1
    }));
    
    setSections(updatedSections);
    await saveSectionOrder(updatedSections);
  };

  const moveSectionDown = async (index: number) => {
    if (index === sections.length - 1) return;
    
    const newSections = [...sections];
    [newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]];
    
    // Update sort orders
    const updatedSections = newSections.map((section, idx) => ({
      ...section,
      sort_order: idx + 1
    }));
    
    setSections(updatedSections);
    await saveSectionOrder(updatedSections);
  };

  const saveSectionOrder = async (updatedSections: SiteSection[]) => {
    try {
      // Update sections individually to avoid upsert issues
      await Promise.all(
        updatedSections.map(section =>
          supabase
            .from('site_sections_new')
            .update({ sort_order: section.sort_order })
            .eq('id', section.id)
        )
      );

      toast({
        title: 'Ordem atualizada!',
        description: 'A ordem das seções foi salva com sucesso.',
      });
    } catch (error) {
      console.error('Error saving section order:', error);
      toast({
        title: 'Erro ao salvar ordem',
        description: 'Não foi possível salvar a nova ordem das seções.',
        variant: 'destructive',
      });
    }
  };

  const toggleSectionActive = async (sectionId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('site_sections_new')
        .update({ is_active: isActive })
        .eq('id', sectionId);

      if (error) throw error;

      setSections(prev => prev.map(section => 
        section.id === sectionId ? { ...section, is_active: isActive } : section
      ));

      toast({
        title: isActive ? 'Seção ativada!' : 'Seção desativada!',
        description: `A seção foi ${isActive ? 'ativada' : 'desativada'} com sucesso.`,
      });
    } catch (error) {
      console.error('Error toggling section:', error);
      toast({
        title: 'Erro ao alterar seção',
        description: 'Não foi possível alterar o status da seção.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveContent = async (sectionKey: string, fieldKey: string, data: Partial<ContentData>) => {
    try {
      const existingContent = contentData.find(content => 
        content.section_key === sectionKey && content.field_key === fieldKey
      );
      
      if (existingContent) {
        // Update existing content in new unified table
        const { error } = await supabase
          .from('site_content_new')
          .update({ field_value: data.field_value || '', ...data })
          .eq('section_key', sectionKey)
          .eq('field_key', fieldKey);

        if (error) throw error;
      } else {
        // Insert new content in new unified table
        const { error } = await supabase
          .from('site_content_new')
          .insert({
            section_key: sectionKey,
            field_key: fieldKey,
            field_type: 'text',
            field_label: fieldKey,
            field_value: data.field_value || '',
            is_required: false,
            sort_order: 0,
            ...data
          });

        if (error) throw error;
      }

      toast({
        title: "Sucesso",
        description: "Conteúdo salvo com sucesso",
      });

      // Reload content data
      loadSections();
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o conteúdo",
        variant: "destructive",
      });
    }
  };

  const handleSectionSelect = (section: SiteSection, mode: 'content' | 'banner' | 'hero') => {
    setSelectedSection(section);
    setEditMode(mode);
  };

  const handleBack = () => {
    console.log('handleBack called'); // Debug log
    setSelectedSection(null);
    setEditMode(null);
  };

  const previewSite = () => {
    window.open('/', '_blank');
  };

  const renderEditor = () => {
    if (!selectedSection || !editMode) return null;

    switch (editMode) {
      case 'banner':
        return <BannerEditor onClose={handleBack} showPreview={false} />;
      case 'hero':
        return <HeroSlideEditor onClose={handleBack} showPreview={false} />;
      case 'content':
        const legacyFormat = convertToLegacyFormat(selectedSection);
        return (
          <ContentEditor
            section={legacyFormat.section}
            fields={legacyFormat.fields}
            contentData={legacyFormat.contentData}
            onSave={handleSaveContent}
            onClose={handleBack}
          />
        );
      default:
        return (
          <SectionEditor 
            section={selectedSection}
            onUpdate={() => loadSections()}
          />
        );
    }
  };

  const renderPreview = () => {
    if (!selectedSection || !editMode) return null;

    switch (editMode) {
      case 'banner':
        return <BannerPreview banners={[]} />;
      case 'hero':
        return <HeroSlidePreview slides={[]} />;
      default:
        return (
          <SectionPreview 
            title={selectedSection.section_title}
            collectionId={null}
            sectionName={selectedSection.section_key}
            visualSettings={{
              visual_theme: 'light',
              layout_style: 'grid-3x3',
              accent_color: '#6BA14A',
              spacing: 'normal',
              show_prices: true,
              show_discount: true
            }}
            isVisible={selectedSection.is_active}
          />
        );
    }
  };

  const getSectionContent = (sectionKey: string) => {
    const items = [];
    
    if (sectionKey === 'header') {
      items.push({
        key: 'banner',
        label: 'Banner Promocional',
        icon: Megaphone,
        mode: 'banner' as const,
        description: 'Editar banners promocionais'
      });
      items.push({
        key: 'content',
        label: 'Navegação & Logo',
        icon: Type,
        mode: 'content' as const,
        description: 'Configurações do header'
      });
    } else if (sectionKey === 'hero') {
      items.push({
        key: 'hero',
        label: 'Slides Hero',
        icon: Image,
        mode: 'hero' as const,
        description: 'Editar slides principais'
      });
      items.push({
        key: 'content',
        label: 'Configurações',
        icon: Settings,
        mode: 'content' as const,
        description: 'Configurações da seção'
      });
    } else {
      items.push({
        key: 'content',
        label: 'Conteúdo',
        icon: Type,
        mode: 'content' as const,
        description: 'Editar textos e conteúdo'
      });
    }
    
    return items;
  };

  // Breadcrumbs component
  const renderBreadcrumbs = () => {
    const breadcrumbs = [];
    
    breadcrumbs.push({
      label: 'Personalização do Site',
      onClick: () => handleBack(),
      active: !selectedSection
    });
    
    if (selectedSection) {
      breadcrumbs.push({
        label: selectedSection.section_title,
        onClick: () => {
          if (editMode && (selectedSection.section_key === 'header' || selectedSection.section_key === 'hero')) {
            setEditMode(null);
          }
        },
        active: !editMode || (selectedSection.section_key !== 'header' && selectedSection.section_key !== 'hero')
      });
      
      if (editMode) {
        const modeLabel = editMode === 'banner' ? 'Banner Promocional' : 
                         editMode === 'hero' ? 'Hero Slides' : 'Conteúdo';
        breadcrumbs.push({
          label: modeLabel,
          active: true
        });
      }
    }
    
    return (
      <nav className="flex items-center space-x-2 text-sm mb-6" aria-label="Breadcrumb">
        <Home className="w-4 h-4 text-muted-foreground" />
        {breadcrumbs.map((crumb, index) => (
          <div key={index} className="flex items-center">
            {index > 0 && <ChevronRight className="w-4 h-4 mx-2 text-muted-foreground" />}
            {crumb.active ? (
              <span className="text-foreground font-medium">{crumb.label}</span>
            ) : (
              <button 
                onClick={crumb.onClick}
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                {crumb.label}
              </button>
            )}
          </div>
        ))}
      </nav>
    );
  };

  // Sidebar navigation component
  const renderSidebar = () => (
    <div className={`bg-background border-r transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-80'}`}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          {!sidebarCollapsed && (
            <h3 className="font-semibold text-sm">Seções do Site</h3>
          )}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className={`h-4 w-4 transition-transform ${sidebarCollapsed ? '' : 'rotate-180'}`} />
          </Button>
        </div>
      </div>
      
      <ScrollArea className="h-[calc(100vh-8rem)]">
        <div className="p-2 space-y-1">
          {sections
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((section, index) => {
              const Icon = getSectionIcon(section.section_type);
              const status = getSectionStatus(section);
              const isSelected = selectedSection?.id === section.id;
              
              return (
                <div key={section.id}>
                  <Button
                    variant={isSelected ? "secondary" : "ghost"}
                    className={`w-full justify-start h-auto p-3 ${sidebarCollapsed ? 'px-2' : ''}`}
                    onClick={() => {
                      if (section.section_key === 'header' || section.section_key === 'hero') {
                        const items = getSectionContent(section.section_key);
                        if (items.length === 1) {
                          handleSectionSelect(section, items[0].mode);
                        } else {
                          setSelectedSection(section);
                          setEditMode(null);
                        }
                      } else {
                        handleSectionSelect(section, 'content');
                      }
                    }}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                          section.is_active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                        }`}>
                          {index + 1}
                        </span>
                        <div className={`p-1 rounded ${isSelected ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      
                      {!sidebarCollapsed && (
                        <div className="flex-1 text-left">
                          <div className="font-medium text-sm truncate">{section.section_title}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={status.color as any} className="text-xs px-1 py-0">
                              {status.text}
                            </Badge>
                            {!section.is_active && (
                              <span className="text-xs text-muted-foreground">Inativo</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </Button>
                  
                  {/* Sub-items for multi-mode sections */}
                  {!sidebarCollapsed && isSelected && (section.section_key === 'header' || section.section_key === 'hero') && !editMode && (
                    <div className="ml-8 mt-1 space-y-1">
                      {getSectionContent(section.section_key).map((item) => {
                        const ItemIcon = item.icon;
                        return (
                          <Button
                            key={item.key}
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start text-xs h-8"
                            onClick={() => handleSectionSelect(section, item.mode)}
                          >
                            <ItemIcon className="w-3 h-3 mr-2" />
                            {item.label}
                          </Button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </ScrollArea>
      
      {!sidebarCollapsed && (
        <div className="p-4 border-t">
          <div className="space-y-2">
            <Button onClick={loadSections} disabled={loading} variant="outline" size="sm" className="w-full">
              <RefreshCw className="h-3 w-3 mr-2" />
              {loading ? 'Carregando...' : 'Atualizar'}
            </Button>
            <Button onClick={previewSite} variant="outline" size="sm" className="w-full">
              <Eye className="h-3 w-3 mr-2" />
              Ver Site
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  // Preview controls component
  const renderPreviewControls = () => (
    <div className="flex items-center justify-between mb-4 p-4 bg-muted/30 rounded-lg">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Preview:</span>
        <div className="flex border rounded-lg bg-background">
          {[
            { mode: 'desktop' as const, icon: Monitor, label: 'Desktop' },
            { mode: 'tablet' as const, icon: Tablet, label: 'Tablet' },
            { mode: 'mobile' as const, icon: Smartphone, label: 'Mobile' }
          ].map(({ mode, icon: Icon, label }) => (
            <Button
              key={mode}
              variant={previewMode === mode ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPreviewMode(mode)}
              className="h-8 px-3"
            >
              <Icon className="w-3 h-3 mr-1" />
              <span className="text-xs">{label}</span>
            </Button>
          ))}
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span>Atualização automática</span>
        </div>
        
        <Button variant="outline" size="sm" onClick={previewSite}>
          <Eye className="w-3 h-3 mr-1" />
          <span className="text-xs">Abrir Site</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">🎨 Personalização do Site</h1>
              <p className="text-muted-foreground text-sm">
                Personalize todas as seções do seu site de forma visual e intuitiva
              </p>
            </div>
            
            {selectedSection && (
              <Button variant="outline" onClick={handleBack} className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Voltar à Visão Geral
              </Button>
            )}
          </div>
          
          {renderBreadcrumbs()}
        </div>
      </div>

      <div className="flex">
        {/* Sidebar Navigation */}
        {renderSidebar()}
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {selectedSection ? (
            <>
              {/* Editor Section */}
              <div className="p-6 border-b bg-muted/20">
                {/* Multi-mode section selection */}
                {(selectedSection.section_key === 'header' || selectedSection.section_key === 'hero') && !editMode ? (
                  <div className="max-w-4xl">
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold mb-2">{selectedSection.section_title}</h2>
                      <p className="text-muted-foreground">Escolha o que deseja editar nesta seção:</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {getSectionContent(selectedSection.section_key).map((item) => {
                        const ItemIcon = item.icon;
                        return (
                          <Card 
                            key={item.key} 
                            className="cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
                            onClick={() => handleSectionSelect(selectedSection, item.mode)}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-center gap-4">
                                <div className="p-3 rounded-lg bg-primary/10">
                                  <ItemIcon className="w-6 h-6 text-primary" />
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-medium mb-1">{item.label}</h3>
                                  <p className="text-sm text-muted-foreground">{item.description}</p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-muted-foreground" />
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* Editor Interface */
                  <div className="max-w-4xl">
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-xl font-semibold">{selectedSection.section_title}</h2>
                        {editMode && (
                          <Badge variant="outline">
                            {editMode === 'banner' ? 'Banner Promocional' : 
                             editMode === 'hero' ? 'Hero Slides' : 'Conteúdo'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {selectedSection.section_type === 'content' ? 'Edite o conteúdo textual desta seção' :
                         selectedSection.section_type === 'hero' ? 'Configure o carrossel principal' :
                         selectedSection.section_type === 'products' ? 'Configure a exibição de produtos' :
                         selectedSection.section_type === 'brands' ? 'Gerencie as marcas dinâmicas' :
                         selectedSection.section_type === 'testimonial' ? 'Configure depoimentos' :
                         selectedSection.section_type === 'newsletter' ? 'Configure inscrição newsletter' :
                         selectedSection.section_type === 'footer' ? 'Configure links do rodapé' :
                         'Configure esta seção'}
                      </p>
                    </div>
                    
                    <Card>
                      <CardContent className="p-6">
                        <ScrollArea className="h-[500px] pr-4">
                          {selectedSection.section_key === 'top_brands' ? (
                            <BrandManagement />
                          ) : (
                            renderEditor()
                          )}
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
              
              {/* Full-Width Preview Section */}
              {editMode && (
                <div className="p-6 bg-background">
                  {renderPreviewControls()}
                  
                  <div className="border rounded-lg overflow-hidden bg-background">
                    <div 
                      className={`mx-auto transition-all duration-300 ${
                        previewMode === 'desktop' ? 'w-full' :
                        previewMode === 'tablet' ? 'w-[768px]' : 'w-[375px]'
                      }`}
                    >
                      {renderPreview()}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Overview - All Sections */
            <div className="p-6">
              <div className="max-w-6xl mx-auto">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold mb-2">🏗️ Estrutura do Site</h2>
                  <p className="text-muted-foreground">Organize e configure as seções na ordem que aparecem no site</p>
                </div>

                <div className="space-y-4">
                  {sections
                    .sort((a, b) => a.sort_order - b.sort_order)
                    .map((section, index) => {
                      const Icon = getSectionIcon(section.section_type);
                      const status = getSectionStatus(section);
                      const filledFields = section.content_fields?.filter(field => field.field_value && field.field_value.trim() !== '').length || 0;
                      const totalFields = section.content_fields?.length || 0;
                      
                      return (
                        <div key={section.id} className="relative">
                          {/* Connection Line */}
                          {index < sections.length - 1 && (
                            <div className="absolute left-8 top-full w-px h-4 bg-border z-0"></div>
                          )}
                          
                          <Card 
                            className={`cursor-pointer transition-all duration-200 hover:shadow-lg relative z-10 ${
                              section.is_active ? 'bg-background border-border' : 'bg-muted/30 border-muted'
                            }`}
                            onClick={() => {
                              if (section.section_key === 'header' || section.section_key === 'hero') {
                                const items = getSectionContent(section.section_key);
                                if (items.length === 1) {
                                  handleSectionSelect(section, items[0].mode);
                                } else {
                                  setSelectedSection(section);
                                }
                              } else {
                                handleSectionSelect(section, 'content');
                              }
                            }}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-center gap-4">
                                {/* Section Number & Icon */}
                                <div className="flex items-center gap-3">
                                  <div className={`
                                    w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm
                                    ${section.is_active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
                                  `}>
                                    {index + 1}
                                  </div>
                                  <div className={`p-3 rounded-lg ${section.is_active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                                    <Icon className="h-6 w-6" />
                                  </div>
                                </div>

                                {/* Section Info */}
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-semibold">{section.section_title}</h3>
                                    <Badge variant={status.color as any} className="text-xs">
                                      {status.text}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground capitalize mb-3">
                                    {section.section_type === 'content' ? 'Conteúdo Textual' :
                                     section.section_type === 'hero' ? 'Carrossel Principal' :
                                     section.section_type === 'products' ? 'Seção de Produtos' :
                                     section.section_type === 'brands' ? 'Marcas Dinâmicas' :
                                     section.section_type === 'testimonial' ? 'Depoimento/Citação' :
                                     section.section_type === 'newsletter' ? 'Inscrição Newsletter' :
                                     section.section_type === 'footer' ? 'Rodapé com Links' :
                                     section.section_type}
                                  </p>
                                  
                                  {/* Progress Bar */}
                                  <div className="flex items-center gap-3">
                                    <div className="flex-1">
                                      <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="text-muted-foreground">Configuração</span>
                                        <span className="font-medium">{filledFields}/{totalFields}</span>
                                      </div>
                                      <div className="w-full bg-muted rounded-full h-2">
                                        <div 
                                          className={`h-2 rounded-full transition-all ${
                                            filledFields === totalFields ? 'bg-green-500' :
                                            filledFields > 0 ? 'bg-yellow-500' : 'bg-red-500'
                                          }`}
                                          style={{ width: `${totalFields > 0 ? (filledFields / totalFields) * 100 : 0}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2">
                                  <div className="flex flex-col gap-1">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 w-6 p-0"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        moveSectionUp(index);
                                      }}
                                      disabled={index === 0}
                                    >
                                      <MoveUp className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 w-6 p-0"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        moveSectionDown(index);
                                      }}
                                      disabled={index === sections.length - 1}
                                    >
                                      <MoveDown className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  
                                  <Button
                                    variant={section.is_active ? "secondary" : "outline"}
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleSectionActive(section.id, !section.is_active);
                                    }}
                                  >
                                    {section.is_active ? 'Ativo' : 'Inativo'}
                                  </Button>
                                  
                                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};