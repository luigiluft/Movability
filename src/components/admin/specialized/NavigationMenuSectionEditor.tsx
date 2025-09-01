import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { supabase } from '@/integrations/supabase/client';
import { SaveStatusIndicator } from '@/components/SaveStatusIndicator';
import { X } from 'lucide-react';

interface Collection {
  id: string;
  name: string;
  shopify_collection_id: string;
  sort_order: number;
}

interface ContentField {
  id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_value: string;
  field_description?: string;
  sort_order: number;
}

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  content_fields?: ContentField[];
}

interface NavigationMenuSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const NavigationMenuSectionEditor = ({ section, onFieldUpdate }: NavigationMenuSectionEditorProps) => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});
  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  
  const getFieldValue = (fieldKey: string) => {
    return fieldValues[fieldKey] || section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  const getCollectionName = (collectionId: string) => {
    const collection = collections.find(c => c.id === collectionId);
    return collection?.name || collectionId;
  };

  useEffect(() => {
    // Initialize field values and selected collections from section data
    const initialFieldValues: Record<string, any> = {};
    section.content_fields?.forEach(field => {
      initialFieldValues[field.field_key] = field.field_value;
    });
    setFieldValues(initialFieldValues);
    
    // Parse selected collections
    const collectionsStr = initialFieldValues.selected_collections;
    if (collectionsStr) {
      try {
        const parsed = Array.isArray(collectionsStr) ? collectionsStr : JSON.parse(collectionsStr || '[]');
        setSelectedCollections(parsed);
      } catch (e) {
        setSelectedCollections([]);
      }
    }
    
    loadCollections();
  }, [section]);

  const loadCollections = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('collections')
        .select('*')
        .not('shopify_collection_id', 'is', null)
        .order('sort_order')
        .order('name');

      if (error) throw error;
      setCollections(data || []);
    } catch (error) {
      console.error('Error loading collections:', error);
      setCollections([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (fieldKey: string, value: any) => {
    setFieldValues(prev => ({ ...prev, [fieldKey]: value }));
    setPendingChanges(prev => new Set(prev).add(fieldKey));
  };

  const handleFieldSave = async (fieldKey: string) => {
    try {
      await onFieldUpdate(section.section_key, fieldKey, fieldValues[fieldKey]);
      setPendingChanges(prev => {
        const newSet = new Set(prev);
        newSet.delete(fieldKey);
        return newSet;
      });
    } catch (error) {
      console.error('Error saving field:', error);
    }
  };

  const handleFieldBlur = (fieldKey: string) => {
    if (pendingChanges.has(fieldKey)) {
      handleFieldSave(fieldKey);
    }
  };

  const addCollection = (collectionId: string) => {
    if (!selectedCollections.includes(collectionId)) {
      const newCollections = [...selectedCollections, collectionId];
      setSelectedCollections(newCollections);
      handleFieldChange('selected_collections', JSON.stringify(newCollections));
    }
  };

  const removeCollection = (collectionId: string) => {
    const newCollections = selectedCollections.filter(id => id !== collectionId);
    setSelectedCollections(newCollections);
    handleFieldChange('selected_collections', JSON.stringify(newCollections));
  };

  const saveAllChanges = async () => {
    for (const fieldKey of pendingChanges) {
      await handleFieldSave(fieldKey);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Configurações do Menu de Navegação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Carregando configurações...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Configurações do Menu de Navegação</CardTitle>
            {pendingChanges.size > 0 && (
              <Button onClick={saveAllChanges} size="sm" className="bg-primary">
                Salvar Tudo ({pendingChanges.size})
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Collections Selection */}
          <div className="space-y-3">
            <Label>Coleções Selecionadas</Label>
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedCollections.map((collectionId) => (
                <Badge key={collectionId} variant="secondary" className="flex items-center gap-1">
                  {getCollectionName(collectionId)}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => removeCollection(collectionId)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
              {selectedCollections.length === 0 && (
                <p className="text-sm text-muted-foreground">Nenhuma coleção selecionada</p>
              )}
            </div>
            
            <Select onValueChange={addCollection}>
              <SelectTrigger>
                <SelectValue placeholder="Adicionar coleção..." />
              </SelectTrigger>
              <SelectContent>
                {collections
                  .filter(collection => !selectedCollections.includes(collection.id))
                  .map((collection) => (
                    <SelectItem key={collection.id} value={collection.id}>
                      {collection.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Selecione quais coleções aparecerão no menu de navegação
            </p>
          </div>

          <Separator />

          {/* Display Style */}
          <div className="space-y-2">
            <Label htmlFor="display_style">Estilo de Exibição</Label>
            <Select 
              value={getFieldValue('display_style') || 'horizontal'}
              onValueChange={(value) => handleFieldChange('display_style', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="horizontal">Horizontal</SelectItem>
                <SelectItem value="dropdown">Dropdown</SelectItem>
                <SelectItem value="grid">Grade</SelectItem>
              </SelectContent>
            </Select>
            {pendingChanges.has('display_style') && (
              <Button 
                size="sm" 
                onClick={() => handleFieldSave('display_style')}
                className="mt-2"
              >
                Salvar Estilo
              </Button>
            )}
          </div>

          <Separator />

          {/* Max Visible Items */}
          <div className="space-y-2">
            <Label htmlFor="max_visible_items">Máximo de Itens Visíveis</Label>
            <Input
              id="max_visible_items"
              type="number"
              value={getFieldValue('max_visible_items') || getFieldValue('max_items_display') || 6}
              onChange={(e) => handleFieldChange('max_visible_items', e.target.value)}
              onBlur={() => handleFieldBlur('max_visible_items')}
              placeholder="6"
              min="1"
              max="20"
            />
            <p className="text-sm text-muted-foreground">
              Número máximo de coleções exibidas antes de mostrar "Mais"
            </p>
          </div>

          <Separator />

          {/* Show Icons Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="show_icons">Mostrar Ícones</Label>
              <p className="text-sm text-muted-foreground">Exibir ícones ao lado dos nomes das coleções</p>
            </div>
            <Switch
              id="show_icons"
              checked={(getFieldValue('show_icons') || getFieldValue('show_all_collections')) !== 'false'}
              onCheckedChange={(checked) => 
                handleFieldChange('show_icons', checked.toString())
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ✨ As alterações aparecerão automaticamente no preview em tempo real
            </p>
            <p className="text-xs text-muted-foreground">
              {collections.length} coleções disponíveis • {selectedCollections.length} selecionadas
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};