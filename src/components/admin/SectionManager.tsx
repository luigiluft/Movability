import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SectionPresetSelector } from './SectionPresetSelector';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronUp, 
  ChevronDown, 
  Eye, 
  EyeOff, 
  Trash2, 
  Package, 
  Image, 
  Navigation, 
  Building2, 
  MessageSquare, 
  Mail, 
  MapPin, 
  Type,
  Settings,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Copy
} from 'lucide-react';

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

  const getSectionIcon = (sectionType: string) => {
    switch (sectionType) {
      case 'hero': return Image;
      case 'products': return Package;
      case 'brands': return Building2;
      case 'testimonial': return MessageSquare;
      case 'newsletter': return Mail;
      case 'footer': return MapPin;
      case 'content': return Type;
      default: return Type;
    }
  };

  const toggleSectionStatus = async (section: SiteSection) => {
    try {
      const { error } = await supabase
        .from('site_sections')
        .update({ is_active: !section.is_active })
        .eq('id', section.id);

      if (error) throw error;

      toast({
        title: "✓ Status atualizado",
        description: `Seção ${section.is_active ? 'desativada' : 'ativada'} com sucesso.`,
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error toggling section status:', error);
      toast({
        title: "Erro ao alterar status",
        description: "Não foi possível alterar o status da seção.",
        variant: "destructive",
      });
    }
  };

  const moveSectionUp = async (section: SiteSection) => {
    try {
      // Get ALL sections ordered by sort_order (not just active ones)
      const { data: allSections, error: fetchError } = await supabase
        .from('site_sections')
        .select('*')
        .order('sort_order');
        
      if (fetchError) throw fetchError;
      
      const currentIndex = allSections.findIndex(s => s.id === section.id);
      if (currentIndex === 0) return; // Already at the top
      
      const sectionAbove = allSections[currentIndex - 1];
      
      // Swap the sort_order values using transaction-safe approach
      const tempOrder = -Math.random() * 10000; // Use larger negative number to avoid conflicts
      const originalSectionOrder = section.sort_order;
      const originalAboveOrder = sectionAbove.sort_order;
      
      await supabase.from('site_sections').update({ sort_order: tempOrder }).eq('id', section.id);
      await supabase.from('site_sections').update({ sort_order: originalSectionOrder }).eq('id', sectionAbove.id);  
      await supabase.from('site_sections').update({ sort_order: originalAboveOrder }).eq('id', section.id);

      toast({
        title: "✓ Seção movida",
        description: "Ordem atualizada com sucesso.",
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error moving section up:', error);
      toast({
        title: "Erro ao mover seção",
        description: "Não foi possível mover a seção para cima.",
        variant: "destructive",
      });
    }
  };

  const moveSectionDown = async (section: SiteSection) => {
    try {
      // Get ALL sections ordered by sort_order (not just active ones)
      const { data: allSections, error: fetchError } = await supabase
        .from('site_sections')
        .select('*')
        .order('sort_order');
        
      if (fetchError) throw fetchError;
      
      const currentIndex = allSections.findIndex(s => s.id === section.id);
      if (currentIndex === allSections.length - 1) return; // Already at the bottom
      
      const sectionBelow = allSections[currentIndex + 1];
      
      // Swap the sort_order values using transaction-safe approach
      const tempOrder = -Math.random() * 10000; // Use larger negative number to avoid conflicts
      const originalSectionOrder = section.sort_order;
      const originalBelowOrder = sectionBelow.sort_order;
      
      await supabase.from('site_sections').update({ sort_order: tempOrder }).eq('id', section.id);
      await supabase.from('site_sections').update({ sort_order: originalSectionOrder }).eq('id', sectionBelow.id);
      await supabase.from('site_sections').update({ sort_order: originalBelowOrder }).eq('id', section.id);

      toast({
        title: "✓ Seção movida",
        description: "Ordem atualizada com sucesso.",
      });

      onSectionsUpdate();
    } catch (error) {
      console.error('Error moving section down:', error);
      toast({
        title: "Erro ao mover seção",
        description: "Não foi possível mover a seção para baixo.",
        variant: "destructive",
      });
    }
  };

  const handlePresetSelection = async (preset: any) => {
    try {
      // Generate unique section key
      const timestamp = Date.now();
      const uniqueSectionKey = `${preset.section_key}_${timestamp}`;

      // Create new section
      const { data: newSection, error: sectionError } = await supabase
        .from('site_sections')
        .insert({
          section_key: uniqueSectionKey,
          section_title: preset.section_title,
          section_type: preset.preset_type,
          is_active: true,
          sort_order: sections.length
        })
        .select()
        .single();

      if (sectionError) throw sectionError;

      // Create content fields for the new section
      const fieldInserts = preset.fields.map((field: any, index: number) => ({
        section_id: newSection.id,
        field_key: field.field_key,
        field_type: field.field_type,
        field_label: field.field_label,
        field_description: field.field_description || null,
        is_required: field.is_required || false,
        sort_order: index + 1
      }));

      const { error: fieldsError } = await supabase
        .from('site_content_fields')
        .insert(fieldInserts);

      if (fieldsError) throw fieldsError;

      // Create default content entries
      const contentInserts = preset.fields.map((field: any) => ({
        key: `${uniqueSectionKey}_${field.field_key}`,
        value: field.default_value || '',
        field_key: field.field_key,
        section: uniqueSectionKey,
        is_active: true
      }));

      const { error: contentError } = await supabase
        .from('site_content')
        .insert(contentInserts);

      if (contentError) throw contentError;

      await onSectionsUpdate();

      toast({
        title: "✓ Seção criada com sucesso",
        description: `A seção "${preset.preset_name}" foi adicionada ao seu site.`,
      });
    } catch (error) {
      console.error('Error creating section from preset:', error);
      toast({
        title: "Erro ao criar seção",
        description: "Não foi possível criar a seção. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const duplicateSection = async (section: SiteSection) => {
    try {
      const timestamp = Date.now();
      const uniqueSectionKey = `${section.section_key}_copy_${timestamp}`;

      // Create new section
      const { data: newSection, error: sectionError } = await supabase
        .from('site_sections')
        .insert({
          section_key: uniqueSectionKey,
          section_title: `${section.section_title} (Cópia)`,
          section_type: section.section_type,
          is_active: false,
          sort_order: sections.length
        })
        .select()
        .single();

      if (sectionError) throw sectionError;

      // Duplicate content fields
      if (section.content_fields) {
        const fieldInserts = section.content_fields.map((field, index) => ({
          section_id: newSection.id,
          field_key: field.field_key,
          field_type: field.field_type,
          field_label: field.field_label,
          field_description: field.field_description || null,
          is_required: field.is_required,
          sort_order: index + 1
        }));

        const { error: fieldsError } = await supabase
          .from('site_content_fields')
          .insert(fieldInserts);

        if (fieldsError) throw fieldsError;

        // Duplicate content
        const contentInserts = section.content_fields.map((field) => ({
          key: `${uniqueSectionKey}_${field.field_key}`,
          value: field.field_value,
          field_key: field.field_key,
          section: uniqueSectionKey,
          is_active: true
        }));

        const { error: contentError } = await supabase
          .from('site_content')
          .insert(contentInserts);

        if (contentError) throw contentError;
      }

      await onSectionsUpdate();

      toast({
        title: "✓ Seção duplicada",
        description: `Cópia de "${section.section_title}" criada com sucesso.`,
      });
    } catch (error) {
      console.error('Error duplicating section:', error);
      toast({
        title: "Erro ao duplicar seção",
        description: "Não foi possível duplicar a seção. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const deleteSection = async (section: SiteSection) => {
    try {
      // Delete content fields first (foreign key constraint)
      const { error: fieldsError } = await supabase
        .from('site_content_fields')
        .delete()
        .eq('section_id', section.id);

      if (fieldsError) throw fieldsError;

      // Delete site content
      const { error: contentError } = await supabase
        .from('site_content')
        .delete()
        .eq('section', section.section_key);

      if (contentError) throw contentError;

      // Delete section
      const { error: sectionError } = await supabase
        .from('site_sections')
        .delete()
        .eq('id', section.id);

      if (sectionError) throw sectionError;

      await onSectionsUpdate();

      toast({
        title: "✓ Seção excluída",
        description: `A seção "${section.section_title}" foi removida.`,
      });
    } catch (error) {
      console.error('Error deleting section:', error);
      toast({
        title: "Erro ao excluir seção",
        description: "Não foi possível excluir a seção. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className={`${sidebarCollapsed ? 'w-16' : 'w-80'} bg-card border-r transition-all duration-200 flex flex-col h-full relative z-10`}>
      {/* Sidebar Header */}
      <div className="p-4 border-b bg-background/50">
        <div className="flex items-center justify-between">
          <div className={`${sidebarCollapsed ? 'hidden' : 'block'}`}>
            <h3 className="text-lg font-semibold">Seções do Site</h3>
            <p className="text-sm text-muted-foreground">
              {sections.length} seções • {sections.filter(s => s.is_active).length} ativas
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={onSidebarToggle}
            className="shrink-0"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </Button>
        </div>

        {/* Add Section Button */}
        {!sidebarCollapsed && (
          <div className="mt-4">
            <SectionPresetSelector onPresetSelect={handlePresetSelection} />
          </div>
        )}
      </div>

      {/* Sections List */}
      <ScrollArea className="flex-1 max-h-[calc(100vh-200px)]">
        <div className="p-2 space-y-2">
          {sections.map((section) => {
            const Icon = getSectionIcon(section.section_type);
            const isSelected = selectedSection?.id === section.id;
            
            return (
              <Card 
                key={section.id}
                className={`cursor-pointer transition-all hover:shadow-sm ${
                  isSelected ? 'ring-2 ring-primary bg-primary/5' : ''
                }`}
                onClick={() => onSectionSelect(section)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <Icon className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />
                    
                    {!sidebarCollapsed && (
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-sm truncate">
                            {section.section_title}
                          </h4>
                          <Badge 
                            variant={section.is_active ? "default" : "secondary"}
                            className="text-xs shrink-0"
                          >
                            {section.is_active ? 'Ativo' : 'Inativo'}
                          </Badge>
                        </div>
                        
                        <p className="text-xs text-muted-foreground mb-2">
                          {section.content_fields?.length || 0} campos • Tipo: {section.section_type}
                        </p>
                        
                        {/* Action buttons */}
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveSectionUp(section);
                            }}
                            disabled={sections.findIndex(s => s.id === section.id) === 0}
                            className="h-7 w-7 p-0"
                            title="Mover para cima"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveSectionDown(section);
                            }}
                            disabled={sections.findIndex(s => s.id === section.id) === sections.length - 1}
                            className="h-7 w-7 p-0"
                            title="Mover para baixo"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateSection(section);
                            }}
                            className="h-7 w-7 p-0"
                            title="Duplicar seção"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSectionStatus(section);
                            }}
                            className="h-7 w-7 p-0"
                            title={section.is_active ? "Ocultar seção" : "Mostrar seção"}
                          >
                            {section.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSection(section);
                            }}
                            className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                            title="Excluir seção"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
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