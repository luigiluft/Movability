import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Save, RefreshCw } from 'lucide-react';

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

interface StandardizedProductsSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const StandardizedProductsSectionEditor = ({ section, onFieldUpdate }: StandardizedProductsSectionEditorProps) => {
  const { toast } = useToast();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(false);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadCollections();
    
    // Initialize field values from section content
    const initialValues: Record<string, string> = {};
    section.content_fields?.forEach(field => {
      initialValues[field.field_key] = field.field_value;
    });
    setFieldValues(initialValues);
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

  const saveAllChanges = async () => {
    const promises = Array.from(pendingChanges).map(fieldKey => 
      handleFieldSave(fieldKey)
    );
    await Promise.all(promises);
    
    toast({
      title: "✓ Todas as alterações salvas",
      description: "Seção atualizada com sucesso!",
    });
  };

  const hasAnyChanges = pendingChanges.size > 0;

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
          <CardTitle>Configurações da Seção de Produtos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Section Title */}
          <div className="space-y-2">
            <Label htmlFor="section-title">Título da Seção</Label>
            <Input
              id="section-title"
              value={getFieldValue('title')}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              onBlur={() => handleFieldBlur('title')}
              placeholder="Ex: Mais Solicitados"
              className={pendingChanges.has('title') ? 'border-amber-400' : ''}
            />
          </div>

          {/* Collection Selection */}
          <div className="space-y-2">
            <Label htmlFor="collection">Coleção</Label>
            <Select 
              value={getFieldValue('collection_id')} 
              onValueChange={(value) => {
                handleFieldChange('collection_id', value);
                handleFieldSave('collection_id');
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma coleção" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as coleções</SelectItem>
                {collections.map((collection) => (
                  <SelectItem key={collection.id} value={collection.id}>
                    {collection.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Products Limit */}
          <div className="space-y-2">
            <Label htmlFor="products-limit">Quantidade de Produtos</Label>
            <Select 
              value={getFieldValue('products_limit') || '6'} 
              onValueChange={(value) => {
                handleFieldChange('products_limit', value);
                handleFieldSave('products_limit');
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4">4 produtos</SelectItem>
                <SelectItem value="6">6 produtos</SelectItem>
                <SelectItem value="8">8 produtos</SelectItem>
                <SelectItem value="12">12 produtos</SelectItem>
                <SelectItem value="16">16 produtos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Layout Style */}
          <div className="space-y-2">
            <Label htmlFor="layout-style">Layout</Label>
            <Select 
              value={getFieldValue('layout_style') || 'grid-3'} 
              onValueChange={(value) => {
                handleFieldChange('layout_style', value);
                handleFieldSave('layout_style');
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="grid-2">Grade 2 colunas</SelectItem>
                <SelectItem value="grid-3">Grade 3 colunas</SelectItem>
                <SelectItem value="grid-4">Grade 4 colunas</SelectItem>
                <SelectItem value="carousel">Carrossel</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort Order */}
          <div className="space-y-2">
            <Label htmlFor="sort-order">Ordenação</Label>
            <Select 
              value={getFieldValue('sort_order_setting') || 'featured'} 
              onValueChange={(value) => {
                handleFieldChange('sort_order_setting', value);
                handleFieldSave('sort_order_setting');
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Destaques</SelectItem>
                <SelectItem value="newest">Mais novos</SelectItem>
                <SelectItem value="price-low">Menor preço</SelectItem>
                <SelectItem value="price-high">Maior preço</SelectItem>
                <SelectItem value="name">Nome A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Button Configuration */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="button-text">Texto do Botão</Label>
              <Input
                id="button-text"
                value={getFieldValue('button_text')}
                onChange={(e) => handleFieldChange('button_text', e.target.value)}
                onBlur={() => handleFieldBlur('button_text')}
                placeholder="Ex: Ver Mais"
                className={pendingChanges.has('button_text') ? 'border-amber-400' : ''}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="button-link">Link do Botão</Label>
              <Input
                id="button-link"
                value={getFieldValue('button_link')}
                onChange={(e) => handleFieldChange('button_link', e.target.value)}
                onBlur={() => handleFieldBlur('button_link')}
                placeholder="Ex: /collection/bikes"
                className={pendingChanges.has('button_link') ? 'border-amber-400' : ''}
              />
            </div>
          </div>

          {/* Display Options */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Opções de Exibição</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="show-prices">Mostrar Preços</Label>
                <Switch
                  id="show-prices"
                  checked={getFieldValue('show_prices') === 'true'}
                  onCheckedChange={(checked) => {
                    handleFieldChange('show_prices', checked.toString());
                    handleFieldSave('show_prices');
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="show-discount">Mostrar Desconto</Label>
                <Switch
                  id="show-discount"
                  checked={getFieldValue('show_discount') === 'true'}
                  onCheckedChange={(checked) => {
                    handleFieldChange('show_discount', checked.toString());
                    handleFieldSave('show_discount');
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="show-add-to-cart">Botão Comprar</Label>
                <Switch
                  id="show-add-to-cart"
                  checked={getFieldValue('show_add_to_cart') === 'true'}
                  onCheckedChange={(checked) => {
                    handleFieldChange('show_add_to_cart', checked.toString());
                    handleFieldSave('show_add_to_cart');
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="show-quick-view">Visualização Rápida</Label>
                <Switch
                  id="show-quick-view"
                  checked={getFieldValue('show_quick_view') === 'true'}
                  onCheckedChange={(checked) => {
                    handleFieldChange('show_quick_view', checked.toString());
                    handleFieldSave('show_quick_view');
                  }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              💡 Alterações são salvas automaticamente e aparecem no preview em tempo real
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};