import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Save, RefreshCw, Plus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Collection {
  id: string;
  name: string;
  shopify_collection_id: string;
}

interface ContentField {
  id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_value: string;
  is_required: boolean;
  sort_order: number;
}

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
  content_fields?: ContentField[];
}

interface StandardizedNavigationMenuEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const StandardizedNavigationMenuEditor = ({ section, onFieldUpdate }: StandardizedNavigationMenuEditorProps) => {
  const { toast } = useToast();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(false);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);

  useEffect(() => {
    loadCollections();
    
    // Initialize field values from section content
    const initialValues: Record<string, string> = {};
    section.content_fields?.forEach(field => {
      initialValues[field.field_key] = field.field_value;
    });
    setFieldValues(initialValues);

    // Parse selected collections
    const selectedCollectionsValue = initialValues['selected_collections'];
    if (selectedCollectionsValue) {
      try {
        const parsed = JSON.parse(selectedCollectionsValue);
        setSelectedCollections(Array.isArray(parsed) ? parsed : []);
      } catch {
        setSelectedCollections([]);
      }
    }
  }, [section]);

  const loadCollections = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('collections')
        .select('id, name, shopify_collection_id')
        .not('shopify_collection_id', 'is', null)
        .order('name');

      if (error) throw error;
      setCollections(data || []);
    } catch (error) {
      console.error('Error loading collections:', error);
      toast({
        title: "Erro ao carregar coleções",
        description: "Não foi possível carregar as coleções disponíveis.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getFieldValue = (fieldKey: string) => {
    return fieldValues[fieldKey] || '';
  };

  const handleFieldChange = (fieldKey: string, value: string) => {
    setFieldValues(prev => ({
      ...prev,
      [fieldKey]: value
    }));
    setPendingChanges(prev => new Set([...prev, fieldKey]));
  };

  const handleFieldSave = async (fieldKey: string) => {
    const value = fieldValues[fieldKey] || '';
    await onFieldUpdate(section.section_key, fieldKey, value);
    setPendingChanges(prev => {
      const newSet = new Set(prev);
      newSet.delete(fieldKey);
      return newSet;
    });
  };

  const handleFieldBlur = (fieldKey: string) => {
    if (pendingChanges.has(fieldKey)) {
      handleFieldSave(fieldKey);
    }
  };

  const addCollection = (collectionId: string) => {
    if (!selectedCollections.includes(collectionId)) {
      const newSelected = [...selectedCollections, collectionId];
      setSelectedCollections(newSelected);
      handleFieldChange('selected_collections', JSON.stringify(newSelected));
      handleFieldSave('selected_collections');
    }
  };

  const removeCollection = (collectionId: string) => {
    const newSelected = selectedCollections.filter(id => id !== collectionId);
    setSelectedCollections(newSelected);
    handleFieldChange('selected_collections', JSON.stringify(newSelected));
    handleFieldSave('selected_collections');
  };

  const saveAllChanges = async () => {
    const promises = Array.from(pendingChanges).map(fieldKey => 
      handleFieldSave(fieldKey)
    );
    await Promise.all(promises);
    
    toast({
      title: "✓ Todas as alterações salvas",
      description: "Menu de navegação atualizado com sucesso!",
    });
  };

  const hasAnyChanges = pendingChanges.size > 0;

  const getCollectionName = (collectionId: string) => {
    return collections.find(c => c.id === collectionId)?.name || collectionId;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Carregando...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {hasAnyChanges && (
        <div className="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <span className="text-sm text-amber-800">Você tem alterações não salvas</span>
          <Button onClick={saveAllChanges} size="sm">
            <Save className="w-4 h-4 mr-2" />
            Salvar Todas
          </Button>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Configurações do Menu de Navegação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Selected Collections */}
          <div className="space-y-3">
            <Label>Coleções Selecionadas</Label>
            
            {selectedCollections.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedCollections.map(collectionId => (
                  <Badge key={collectionId} variant="secondary" className="flex items-center gap-1">
                    {getCollectionName(collectionId)}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 w-4 h-4"
                      onClick={() => removeCollection(collectionId)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}

            <Select onValueChange={addCollection}>
              <SelectTrigger>
                <SelectValue placeholder="Adicionar coleção ao menu" />
              </SelectTrigger>
              <SelectContent>
                {collections
                  .filter(collection => !selectedCollections.includes(collection.id))
                  .map((collection) => (
                    <SelectItem key={collection.id} value={collection.id}>
                      <div className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        {collection.name}
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            
            <p className="text-xs text-muted-foreground">
              Total: {selectedCollections.length} coleções selecionadas
            </p>
          </div>

          {/* Display Style */}
          <div className="space-y-2">
            <Label htmlFor="display-style">Estilo de Exibição</Label>
            <Select 
              value={getFieldValue('display_style') || 'horizontal'} 
              onValueChange={(value) => {
                handleFieldChange('display_style', value);
                handleFieldSave('display_style');
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="horizontal">Horizontal</SelectItem>
                <SelectItem value="dropdown">Dropdown</SelectItem>
                <SelectItem value="mega-menu">Mega Menu</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Max Visible Items */}
          <div className="space-y-2">
            <Label htmlFor="max-visible-items">Itens Visíveis</Label>
            <Select 
              value={getFieldValue('max_visible_items') || '6'} 
              onValueChange={(value) => {
                handleFieldChange('max_visible_items', value);
                handleFieldSave('max_visible_items');
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4">4 itens</SelectItem>
                <SelectItem value="6">6 itens</SelectItem>
                <SelectItem value="8">8 itens</SelectItem>
                <SelectItem value="10">10 itens</SelectItem>
                <SelectItem value="0">Todos os itens</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Show Icons */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="show-icons">Mostrar Ícones</Label>
              <p className="text-xs text-muted-foreground">
                Exibir ícones ao lado dos nomes das coleções
              </p>
            </div>
            <Switch
              id="show-icons"
              checked={getFieldValue('show_icons') !== 'false'}
              onCheckedChange={(checked) => {
                handleFieldChange('show_icons', checked.toString());
                handleFieldSave('show_icons');
              }}
            />
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              💡 As alterações no menu aparecem automaticamente na navegação principal
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};