import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Plus, Settings, Sparkles, X } from 'lucide-react';
import { DragDropSectionTable } from './DragDropSectionTable';
import { SectionCustomization } from './SectionCustomization';
import { OrderingField } from './OrderingField';
import { SectionPreview } from './SectionPreview';

interface FeaturedSection {
  id: string;
  section_name: string;
  title: string;
  collection_id: string | null;
  is_active: boolean;
  sort_order: number;
  visual_theme: string;
  layout_style: string;
  accent_color: string;
  spacing: string;
  show_prices: boolean;
  show_discount: boolean;
  collections?: {
    id: string;
    name: string;
  };
}

interface Collection {
  id: string;
  name: string;
}

export const FeaturedSectionsManagement = () => {
  const [sections, setSections] = useState<FeaturedSection[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSection, setEditingSection] = useState<FeaturedSection | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    section_name: '',
    title: '',
    collection_id: '',
    is_active: true,
    sort_order: 0,
    visual_theme: 'light',
    layout_style: 'grid-3x3',
    accent_color: '#6BA14A',
    spacing: 'normal',
    show_prices: true,
    show_discount: true
  });

  // Load sections and collections
  const loadData = async () => {
    try {
      setLoading(true);

      // Load sections
      const { data: sectionsData, error: sectionsError } = await supabase
        .from('featured_sections')
        .select(`
          *,
          collections(id, name)
        `)
        .order('sort_order');

      if (sectionsError) throw sectionsError;

      // Load collections
      const { data: collectionsData, error: collectionsError } = await supabase
        .from('collections')
        .select('id, name')
        .order('name');

      if (collectionsError) throw collectionsError;

      setSections(sectionsData || []);
      setCollections(collectionsData || []);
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

  // Save section (create or update)
  const handleSave = async () => {
    try {
      const sectionData = {
        section_name: formData.section_name,
        title: formData.title,
        collection_id: formData.collection_id || null,
        is_active: formData.is_active,
        sort_order: formData.sort_order,
        visual_theme: formData.visual_theme,
        layout_style: formData.layout_style,
        accent_color: formData.accent_color,
        spacing: formData.spacing,
        show_prices: formData.show_prices,
        show_discount: formData.show_discount
      };

      if (editingSection) {
        // Update existing section
        const { error } = await supabase
          .from('featured_sections')
          .update(sectionData)
          .eq('id', editingSection.id);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Seção atualizada com sucesso",
        });
      } else {
        // Create new section
        const { error } = await supabase
          .from('featured_sections')
          .insert(sectionData);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Seção criada com sucesso",
        });
      }

      // Reset form and reload data
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving section:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar a seção",
        variant: "destructive",
      });
    }
  };

  // Delete section
  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta seção?')) return;

    try {
      const { error } = await supabase
        .from('featured_sections')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Seção excluída com sucesso",
      });
      
      loadData();
    } catch (error) {
      console.error('Error deleting section:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a seção",
        variant: "destructive",
      });
    }
  };

  // Utility functions
  const resetForm = () => {
    setFormData({
      section_name: '',
      title: '',
      collection_id: '',
      is_active: true,
      sort_order: 0,
      visual_theme: 'light',
      layout_style: 'grid-3x3',
      accent_color: '#6BA14A',
      spacing: 'normal',
      show_prices: true,
      show_discount: true
    });
    setEditingSection(null);
    setIsCreating(false);
  };

  // Start editing
  const startEdit = (section: FeaturedSection) => {
    setEditingSection(section);
    setFormData({
      section_name: section.section_name,
      title: section.title,
      collection_id: section.collection_id || '',
      is_active: section.is_active,
      sort_order: section.sort_order,
      visual_theme: section.visual_theme || 'light',
      layout_style: section.layout_style || 'grid-3x3',
      accent_color: section.accent_color || '#6BA14A',
      spacing: section.spacing || 'normal',
      show_prices: section.show_prices ?? true,
      show_discount: section.show_discount ?? true
    });
    setIsCreating(true);
  };

  // Reorder sections
  const handleReorder = async (reorderedSections: FeaturedSection[]) => {
    try {
      // Update all sections with new sort_order
      const updates = reorderedSections.map(section => 
        supabase
          .from('featured_sections')
          .update({ sort_order: section.sort_order })
          .eq('id', section.id)
      );

      await Promise.all(updates);
      setSections(reorderedSections);
      
      toast({
        title: "Sucesso",
        description: "Ordem das seções atualizada",
      });
    } catch (error) {
      console.error('Error reordering sections:', error);
      toast({
        title: "Erro",
        description: "Não foi possível reordenar as seções",
        variant: "destructive",
      });
    }
  };

  // Move section up/down
  const handleMoveUp = (section: FeaturedSection) => {
    const currentIndex = sections.findIndex(s => s.id === section.id);
    if (currentIndex > 0) {
      const newSections = [...sections];
      [newSections[currentIndex], newSections[currentIndex - 1]] = 
      [newSections[currentIndex - 1], newSections[currentIndex]];
      
      // Update sort_order
      const updatedSections = newSections.map((s, index) => ({
        ...s,
        sort_order: index + 1
      }));
      
      handleReorder(updatedSections);
    }
  };

  const handleMoveDown = (section: FeaturedSection) => {
    const currentIndex = sections.findIndex(s => s.id === section.id);
    if (currentIndex < sections.length - 1) {
      const newSections = [...sections];
      [newSections[currentIndex], newSections[currentIndex + 1]] = 
      [newSections[currentIndex + 1], newSections[currentIndex]];
      
      // Update sort_order
      const updatedSections = newSections.map((s, index) => ({
        ...s,
        sort_order: index + 1
      }));
      
      handleReorder(updatedSections);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return <div className="p-6">Carregando...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Modern Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Seções Dinâmicas</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Configure e personalize as seções de produtos da página inicial
          </p>
        </div>
        <Button 
          onClick={() => setIsCreating(true)} 
          className="flex items-center gap-2 shadow-card hover:shadow-card-hover transition-all"
        >
          <Plus className="w-4 h-4" />
          Nova Seção
        </Button>
      </div>

      {/* Modern Form for creating/editing */}
      {isCreating && (
        <div className="space-y-6">
          <Card className="border-0 shadow-card bg-gradient-subtle">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Settings className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">
                      {editingSection ? 'Editar Seção' : 'Nova Seção'}
                    </CardTitle>
                    <CardDescription className="text-base">
                      Configure os detalhes e personalização visual da seção
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetForm}
                  className="h-8 w-8 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Preview and Configuration Layout */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Configuration Panel - Left */}
                <div className="xl:col-span-2 space-y-6">
                  {/* Basic Configuration */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="section_name" className="text-sm font-medium">
                      Nome da Seção
                    </Label>
                    <Input
                      id="section_name"
                      value={formData.section_name}
                      onChange={(e) => setFormData({ ...formData, section_name: e.target.value })}
                      placeholder="ex: seminova, promocoes"
                      className="border-border bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-sm font-medium">
                      Título Exibido
                    </Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="ex: Coleção Seminova"
                      className="border-border bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="collection" className="text-sm font-medium">
                      Coleção
                    </Label>
                    <Select
                      value={formData.collection_id}
                      onValueChange={(value) => setFormData({ ...formData, collection_id: value })}
                    >
                      <SelectTrigger className="border-border bg-background">
                        <SelectValue placeholder="Selecione uma coleção" />
                      </SelectTrigger>
                      <SelectContent>
                        {collections.map((collection) => (
                          <SelectItem key={collection.id} value={collection.id}>
                            {collection.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <OrderingField
                    value={formData.sort_order}
                    onChange={(value) => setFormData({ ...formData, sort_order: value })}
                    existingOrders={sections.map(s => s.sort_order)}
                    isEditing={!!editingSection}
                  />

                  <div className="flex items-center space-x-3 pt-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <Label htmlFor="is_active" className="text-sm font-medium">
                      Seção Ativa
                    </Label>
                  </div>
                </div>

                    {/* Visual Customization */}
                    <SectionCustomization
                      formData={{
                        visual_theme: formData.visual_theme,
                        layout_style: formData.layout_style,
                        accent_color: formData.accent_color,
                        spacing: formData.spacing,
                        show_prices: formData.show_prices,
                        show_discount: formData.show_discount
                      }}
                      onUpdate={(field, value) => setFormData({ ...formData, [field]: value })}
                    />
                  </div>
                </div>

                {/* Preview Panel - Right */}
                <div className="xl:col-span-1">
                  <SectionPreview
                    title={formData.title}
                    collectionId={formData.collection_id}
                    sectionName={formData.section_name}
                    visualSettings={{
                      visual_theme: formData.visual_theme,
                      layout_style: formData.layout_style,
                      accent_color: formData.accent_color,
                      spacing: formData.spacing,
                      show_prices: formData.show_prices,
                      show_discount: formData.show_discount
                    }}
                    isVisible={true}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-border">
                <Button onClick={handleSave} className="flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  {editingSection ? 'Atualizar' : 'Criar'} Seção
                </Button>
                <Button variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modern Drag & Drop Table */}
      <DragDropSectionTable
        sections={sections}
        onReorder={handleReorder}
        onEdit={startEdit}
        onDelete={handleDelete}
        onMoveUp={handleMoveUp}
        onMoveDown={handleMoveDown}
      />
    </div>
  );
};