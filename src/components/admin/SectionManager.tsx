import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Plus, 
  Trash2, 
  Copy, 
  Eye, 
  EyeOff, 
  GripVertical,
  Settings,
  Type,
  Image,
  ChevronDown,
  ChevronRight,
  Building2,
  Quote,
  Mail,
  MapPin,
  Menu,
  Star,
  Package,
  Recycle,
  Megaphone,
  Layout,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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

interface SectionManagerProps {
  sections: SiteSection[];
  selectedSection: SiteSection | null;
  onSectionSelect: (section: SiteSection) => void;
  onSectionsUpdate: () => void;
  sidebarCollapsed: boolean;
  onSidebarToggle: () => void;
}

export const SectionManager = ({ 
  sections, 
  selectedSection, 
  onSectionSelect, 
  onSectionsUpdate,
  sidebarCollapsed,
  onSidebarToggle
}: SectionManagerProps) => {
  const { toast } = useToast();
  const [deleteSection, setDeleteSection] = useState<SiteSection | null>(null);

  const getSectionIcon = (sectionType: string, sectionKey?: string) => {
    // Check for specific section keys first
    switch (sectionKey) {
      case 'header':
        return Layout;
      case 'navigation_menu':
        return Menu;
      case 'most_requested':
        return Star;
      case 'top_brands':
        return Building2;
      case 'seminovas':
        return Recycle;
      case 'promotional_banner':
        return Megaphone;
      default:
        break;
    }
    
    // Fallback to section type
    switch (sectionType) {
      case 'hero': return Image;
      case 'products': return Package;
      case 'brands': return Building2;
      case 'testimonial': return Quote;
      case 'newsletter': return Mail;
      case 'footer': return MapPin;
      case 'content': return Type;
      default: return Type;
    }
  };

  const toggleSectionStatus = async (section: SiteSection) => {
    try {
      const { error } = await supabase
        .from('site_sections_new')
        .update({ is_active: !section.is_active })
        .eq('id', section.id);

      if (error) throw error;

      toast({
        title: "Status atualizado",
        description: `Seção ${section.is_active ? 'desativada' : 'ativada'} com sucesso.`,
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error toggling section status:', error);
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status da seção.",
        variant: "destructive",
      });
    }
  };

  const duplicateSection = async (section: SiteSection) => {
    try {
      // Create new section
      const newSectionKey = `${section.section_key}_copy_${Date.now()}`;
      const { data: newSection, error: sectionError } = await supabase
        .from('site_sections_new')
        .insert({
          section_key: newSectionKey,
          section_title: `${section.section_title} (Cópia)`,
          section_type: section.section_type,
          is_active: false,
          sort_order: sections.length
        })
        .select()
        .single();

      if (sectionError) throw sectionError;

      // Duplicate content fields
      if (section.content_fields && section.content_fields.length > 0) {
        const fieldsToInsert = section.content_fields.map(field => ({
          section_key: newSectionKey,
          field_key: field.field_key,
          field_type: field.field_type,
          field_label: field.field_label,
          field_value: field.field_value,
          field_description: field.field_description,
          is_required: field.is_required,
          sort_order: field.sort_order
        }));

        const { error: fieldsError } = await supabase
          .from('site_content_new')
          .insert(fieldsToInsert);

        if (fieldsError) throw fieldsError;
      }

      toast({
        title: "Seção duplicada",
        description: "A seção foi duplicada com sucesso.",
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error duplicating section:', error);
      toast({
        title: "Erro",
        description: "Não foi possível duplicar a seção.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSection = async () => {
    if (!deleteSection) return;

    try {
      // Delete content fields first
      await supabase
        .from('site_content_new')
        .delete()
        .eq('section_key', deleteSection.section_key);

      // Delete section
      const { error } = await supabase
        .from('site_sections_new')
        .delete()
        .eq('id', deleteSection.id);

      if (error) throw error;

      toast({
        title: "Seção removida",
        description: "A seção foi removida com sucesso.",
      });

      if (selectedSection?.id === deleteSection.id) {
        onSectionSelect(sections.filter(s => s.id !== deleteSection.id)[0] || sections[0]);
      }

      onSectionsUpdate();
      setDeleteSection(null);
    } catch (error) {
      console.error('Error deleting section:', error);
      toast({
        title: "Erro",
        description: "Não foi possível remover a seção.",
        variant: "destructive",
      });
    }
  };

  const availableSections = [
    { key: 'hero', title: 'Seção Hero', type: 'hero' },
    { key: 'promotional_banner', title: 'Banner Promocional', type: 'content' },
    { key: 'most_requested', title: 'Mais Procurados', type: 'products' },
    { key: 'seminovas', title: 'Seminovas', type: 'products' },
    { key: 'top_brands', title: 'Principais Marcas', type: 'brands' },
    { key: 'testimonial', title: 'Depoimentos', type: 'testimonial' },
    { key: 'press', title: 'Imprensa', type: 'content' },
    { key: 'affiliates', title: 'Afiliados', type: 'content' },
    { key: 'newsletter', title: 'Newsletter', type: 'newsletter' },
    { key: 'header', title: 'Cabeçalho', type: 'content' },
    { key: 'footer', title: 'Rodapé', type: 'footer' },
  ];

  const moveSectionUp = async (section: SiteSection, currentIndex: number) => {
    if (currentIndex === 0) return;
    
    try {
      const sectionAbove = sections[currentIndex - 1];
      
      // Swap sort orders
      await supabase
        .from('site_sections_new')
        .update({ sort_order: sectionAbove.sort_order })
        .eq('id', section.id);
        
      await supabase
        .from('site_sections_new')
        .update({ sort_order: section.sort_order })
        .eq('id', sectionAbove.id);

      toast({
        title: "Seção movida",
        description: "A seção foi movida para cima com sucesso.",
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error moving section up:', error);
      toast({
        title: "Erro",
        description: "Não foi possível mover a seção.",
        variant: "destructive",
      });
    }
  };

  const moveSectionDown = async (section: SiteSection, currentIndex: number) => {
    if (currentIndex === sections.length - 1) return;
    
    try {
      const sectionBelow = sections[currentIndex + 1];
      
      // Swap sort orders
      await supabase
        .from('site_sections_new')
        .update({ sort_order: sectionBelow.sort_order })
        .eq('id', section.id);
        
      await supabase
        .from('site_sections_new')
        .update({ sort_order: section.sort_order })
        .eq('id', sectionBelow.id);

      toast({
        title: "Seção movida",
        description: "A seção foi movida para baixo com sucesso.",
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error moving section down:', error);
      toast({
        title: "Erro",
        description: "Não foi possível mover a seção.",
        variant: "destructive",
      });
    }
  };

  const addSection = async (sectionTemplate: any) => {
    try {
      const newSectionKey = `${sectionTemplate.key}_${Date.now()}`;
      const { error } = await supabase
        .from('site_sections_new')
        .insert({
          section_key: newSectionKey,
          section_title: sectionTemplate.title,
          section_type: sectionTemplate.type,
          is_active: true,
          sort_order: sections.length
        });

      if (error) throw error;

      toast({
        title: "Seção adicionada",
        description: `A seção "${sectionTemplate.title}" foi adicionada com sucesso.`,
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error adding section:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a seção.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className={`${sidebarCollapsed ? 'w-16' : 'w-[400px]'} border-r bg-card transition-all duration-300 flex flex-col`}>
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          {!sidebarCollapsed && (
            <div>
              <h3 className="font-semibold">Seções do Site</h3>
              <p className="text-sm text-muted-foreground">
                {sections.length} seções • {sections.filter(s => s.is_active).length} ativas
              </p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSidebarToggle}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Add Section Button */}
      {!sidebarCollapsed && (
        <div className="p-4 border-b">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="w-full" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Seção
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {availableSections.map((section) => (
                <DropdownMenuItem
                  key={section.key}
                  onClick={() => addSection(section)}
                  className="flex items-center gap-2"
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    {React.createElement(getSectionIcon(section.type), { className: "w-3 h-3" })}
                  </div>
                  {section.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Sections List */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {sections.map((section, index) => {
            const Icon = getSectionIcon(section.section_type);
            const isSelected = selectedSection?.id === section.id;
            
            return (
              <Card key={section.id} className={`${isSelected ? 'ring-2 ring-primary' : ''}`}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    {!sidebarCollapsed && <GripVertical className="w-4 h-4 text-muted-foreground cursor-move" />}
                    {React.createElement(getSectionIcon(section.section_type, section.section_key), { className: "w-4 h-4 text-muted-foreground" })}
                    
                    {!sidebarCollapsed && (
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p 
                            className="font-medium truncate cursor-pointer"
                            onClick={() => onSectionSelect(section)}
                          >
                            {section.section_title}
                          </p>
                          <div className="flex items-center gap-1">
                            <Badge 
                              variant={section.is_active ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {section.is_active ? 'Ativo' : 'Inativo'}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {section.content_fields?.length || 0} campos editáveis
                        </p>
                        
                        {/* Section Actions */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => moveSectionUp(section, index)}
                              disabled={index === 0}
                              className="h-6 px-2 text-xs"
                              title="Mover para cima"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => moveSectionDown(section, index)}
                              disabled={index === sections.length - 1}
                              className="h-6 px-2 text-xs"
                              title="Mover para baixo"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleSectionStatus(section)}
                              className="h-6 px-2 text-xs"
                            >
                              {section.is_active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => duplicateSection(section)}
                              className="h-6 px-2 text-xs"
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-xs text-destructive hover:text-destructive"
                                onClick={() => setDeleteSection(section)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remover Seção</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja remover a seção "{section.section_title}"? 
                                  Esta ação não pode ser desfeita e todos os conteúdos da seção serão perdidos.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={handleDeleteSection}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Remover
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};