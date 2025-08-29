import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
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
  FileText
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

export const SiteCustomization = () => {
  console.log('SiteCustomization component rendering'); // Debug log
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<SiteSection[]>([]);
  const [selectedSection, setSelectedSection] = useState<SiteSection | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState('overview');
  const [editMode, setEditMode] = useState<'content' | 'banner' | 'hero' | null>(null);
  const [contentData, setContentData] = useState<ContentData[]>([]);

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
    setActiveTab('editor');
  };

  const handleBack = () => {
    console.log('handleBack called'); // Debug log
    setSelectedSection(null);
    setEditMode(null);
    setActiveTab('overview');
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">🎨 Personalização do Site</h2>
          <p className="text-muted-foreground">
            Personalize todas as seções do seu site de forma visual e intuitiva
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={previewSite}>
            <Eye className="h-4 w-4 mr-2" />
            Ver Site
          </Button>
          <Button onClick={loadSections} disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Carregando...' : 'Atualizar'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="editor">Editor</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Section Cards Grid - Organized by Visual Hierarchy */}
          <div className="space-y-8">
            {/* Website Structure Header */}
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-2">🏗️ Estrutura do Site</h3>
              <p className="text-muted-foreground">Organize as seções na ordem que aparecem no site</p>
            </div>

            {/* Sections organized by hierarchy */}
            <div className="space-y-4">
              {sections
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((section, index) => {
                  const Icon = getSectionIcon(section.section_type);
                  const status = getSectionStatus(section);
                  const filledFields = section.content_fields?.filter(field => field.field_value && field.field_value.trim() !== '').length || 0;
                  const totalFields = section.content_fields?.length || 0;
                  
                  // Create visual connection between sections
                  const isFirst = index === 0;
                  const isLast = index === sections.length - 1;

                  return (
                    <div key={section.id} className="relative">
                      {/* Connection Line */}
                      {!isLast && (
                        <div className="absolute left-8 top-full w-px h-4 bg-border z-0"></div>
                      )}
                      
                      <Card 
                        className={`cursor-pointer transition-all duration-200 hover:shadow-lg relative z-10 ${
                          selectedSection?.id === section.id ? 'ring-2 ring-primary shadow-lg' : ''
                        } ${
                          section.is_active ? 'bg-background' : 'bg-muted/30'
                        }`}
                        onClick={() => {
                          // Handle different section types
                          if (section.section_key === 'header' || section.section_key === 'hero') {
                            // Show selection for multi-mode sections
                            const items = getSectionContent(section.section_key);
                            if (items.length === 1) {
                              handleSectionSelect(section, items[0].mode);
                            } else {
                              setSelectedSection(section);
                              setActiveTab('editor');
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
                                {section.section_key === 'hero' && (
                                  <Badge variant="outline" className="text-xs">
                                    Já Configurado
                                  </Badge>
                                )}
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

            {/* Quick Actions */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-center gap-4">
                <Button onClick={loadSections} disabled={loading} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Atualizar Seções
                </Button>
                <Button onClick={previewSite} variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Site Completo
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="editor" className="space-y-6">
          {selectedSection ? (
            <div className="space-y-6">
              {/* Back Button */}
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={handleBack} className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Voltar
                </Button>
                <div>
                  <h2 className="text-xl font-semibold">{selectedSection.section_title}</h2>
                  <p className="text-sm text-muted-foreground">
                    {selectedSection.section_type === 'content' ? 'Conteúdo Textual' :
                     selectedSection.section_type === 'hero' ? 'Carrossel Principal' :
                     selectedSection.section_type === 'products' ? 'Seção de Produtos' :
                     selectedSection.section_type === 'brands' ? 'Marcas Dinâmicas' :
                     selectedSection.section_type === 'testimonial' ? 'Depoimento/Citação' :
                     selectedSection.section_type === 'newsletter' ? 'Inscrição Newsletter' :
                     selectedSection.section_type === 'footer' ? 'Rodapé com Links' :
                     selectedSection.section_type}
                  </p>
                </div>
              </div>

              {/* Multi-mode sections show option selection */}
              {(selectedSection.section_key === 'header' || selectedSection.section_key === 'hero') && !editMode ? (
                <div className="grid gap-4">
                  <h3 className="text-lg font-medium">Escolha o que deseja editar:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {getSectionContent(selectedSection.section_key).map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <Card 
                          key={item.key} 
                          className="cursor-pointer hover:shadow-lg transition-all"
                          onClick={() => handleSectionSelect(selectedSection, item.mode)}
                        >
                          <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                              <div className="p-3 rounded-lg bg-primary/10">
                                <ItemIcon className="w-6 h-6 text-primary" />
                              </div>
                              <div>
                                <h4 className="font-medium">{item.label}</h4>
                                <p className="text-sm text-muted-foreground">{item.description}</p>
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto" />
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {/* Editor Panel */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="h-5 w-5" />
                        Editar: {selectedSection.section_title}
                        {editMode && (
                          <Badge variant="outline" className="ml-2">
                            {editMode === 'banner' ? 'Banner' : 
                             editMode === 'hero' ? 'Hero Slides' : 'Conteúdo'}
                          </Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[700px] pr-4">
                        {selectedSection.section_key === 'top_brands' ? (
                          <BrandManagement />
                        ) : (
                          renderEditor()
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                  
                  {/* Preview Panel */}
                  <div className="space-y-6">
                    {renderPreview()}
                    
                    {/* Quick Actions */}
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-sm text-muted-foreground">
                              Preview sincronizado
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={handleBack}
                            >
                              ← Voltar
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={previewSite}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              Ver Site
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Selecione uma Seção</h3>
                  <p className="text-muted-foreground mb-4">
                    Escolha uma seção na Visão Geral para começar a editar
                  </p>
                  <Button onClick={() => setActiveTab('overview')} variant="outline">
                    Ver Todas as Seções
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Preview do Site Completo
                <div className="flex gap-2">
                  {(['desktop', 'tablet', 'mobile'] as const).map((mode) => (
                    <Button
                      key={mode}
                      size="sm"
                      variant={previewMode === mode ? "default" : "outline"}
                      onClick={() => setPreviewMode(mode)}
                    >
                      {mode}
                    </Button>
                  ))}
                  <Button variant="outline" onClick={previewSite}>
                    <Eye className="h-4 w-4 mr-2" />
                    Abrir Site
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`mx-auto border rounded-lg overflow-hidden ${
                previewMode === 'desktop' ? 'max-w-full' :
                previewMode === 'tablet' ? 'max-w-2xl' : 'max-w-sm'
              }`}>
                <iframe 
                  src="/"
                  className={`w-full border-0 ${
                    previewMode === 'desktop' ? 'h-[800px]' :
                    previewMode === 'tablet' ? 'h-[600px]' : 'h-[700px]'
                  }`}
                  title="Site Preview"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};