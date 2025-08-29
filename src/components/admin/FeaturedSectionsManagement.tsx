import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2 } from 'lucide-react';

interface FeaturedSection {
  id: string;
  section_name: string;
  title: string;
  collection_id: string | null;
  is_active: boolean;
  sort_order: number;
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
    sort_order: 0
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
      if (editingSection) {
        // Update existing section
        const { error } = await supabase
          .from('featured_sections')
          .update({
            section_name: formData.section_name,
            title: formData.title,
            collection_id: formData.collection_id || null,
            is_active: formData.is_active,
            sort_order: formData.sort_order
          })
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
          .insert({
            section_name: formData.section_name,
            title: formData.title,
            collection_id: formData.collection_id || null,
            is_active: formData.is_active,
            sort_order: formData.sort_order
          });

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Seção criada com sucesso",
        });
      }

      // Reset form and reload data
      setFormData({
        section_name: '',
        title: '',
        collection_id: '',
        is_active: true,
        sort_order: 0
      });
      setEditingSection(null);
      setIsCreating(false);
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

  // Start editing
  const startEdit = (section: FeaturedSection) => {
    setEditingSection(section);
    setFormData({
      section_name: section.section_name,
      title: section.title,
      collection_id: section.collection_id || '',
      is_active: section.is_active,
      sort_order: section.sort_order
    });
    setIsCreating(true);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingSection(null);
    setIsCreating(false);
    setFormData({
      section_name: '',
      title: '',
      collection_id: '',
      is_active: true,
      sort_order: 0
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return <div className="p-6">Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Seções Dinâmicas</h2>
          <p className="text-muted-foreground">
            Gerencie as seções de produtos exibidas na página inicial
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nova Seção
        </Button>
      </div>

      {/* Form for creating/editing */}
      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingSection ? 'Editar Seção' : 'Nova Seção'}
            </CardTitle>
            <CardDescription>
              Configure os detalhes da seção que será exibida na página inicial
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="section_name">Nome da Seção</Label>
                <Input
                  id="section_name"
                  value={formData.section_name}
                  onChange={(e) => setFormData({ ...formData, section_name: e.target.value })}
                  placeholder="ex: seminova, promocoes"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Título Exibido</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="ex: Coleção Seminova"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="collection">Coleção</Label>
                <Select
                  value={formData.collection_id}
                  onValueChange={(value) => setFormData({ ...formData, collection_id: value })}
                >
                  <SelectTrigger>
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
              <div className="space-y-2">
                <Label htmlFor="sort_order">Ordem de Exibição</Label>
                <Input
                  id="sort_order"
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Seção Ativa</Label>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave}>
                {editingSection ? 'Atualizar' : 'Criar'} Seção
              </Button>
              <Button variant="outline" onClick={cancelEdit}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table of existing sections */}
      <Card>
        <CardHeader>
          <CardTitle>Seções Existentes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Coleção</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ordem</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.map((section) => (
                <TableRow key={section.id}>
                  <TableCell className="font-medium">{section.section_name}</TableCell>
                  <TableCell>{section.title}</TableCell>
                  <TableCell>{section.collections?.name || 'Nenhuma'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded text-xs ${
                      section.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {section.is_active ? 'Ativa' : 'Inativa'}
                    </span>
                  </TableCell>
                  <TableCell>{section.sort_order}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(section)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(section.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};