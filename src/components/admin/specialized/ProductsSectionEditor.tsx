import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { 
  ShoppingBag, 
  Layout, 
  Settings,
  Save,
  Tag,
  Grid3X3,
  Palette
} from 'lucide-react';

interface Collection {
  id: string;
  name: string;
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

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
  content_fields?: ContentField[];
}

interface ProductsSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const ProductsSectionEditor = ({ section, onFieldUpdate }: ProductsSectionEditorProps) => {
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() => {
    const initialValues: Record<string, string> = {};
    section.content_fields?.forEach(field => {
      initialValues[field.field_key] = field.field_value || '';
    });
    return initialValues;
  });

  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('collections')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setCollections(data || []);
    } catch (error) {
      console.error('Error loading collections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (fieldKey: string, value: string) => {
    setFieldValues(prev => ({
      ...prev,
      [fieldKey]: value
    }));

    setPendingChanges(prev => new Set(prev).add(fieldKey));
  };

  const handleFieldSave = (fieldKey: string) => {
    onFieldUpdate(section.section_key, fieldKey, fieldValues[fieldKey]);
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

  const saveAllChanges = () => {
    pendingChanges.forEach(fieldKey => {
      onFieldUpdate(section.section_key, fieldKey, fieldValues[fieldKey]);
    });
    setPendingChanges(new Set());
  };

  const hasAnyChanges = pendingChanges.size > 0;

  return (
    <div className="space-y-8">
      {/* Save All Button */}
      {hasAnyChanges && (
        <div className="flex items-center justify-between p-6 bg-primary/5 border border-primary/20 rounded-lg">
          <div>
            <p className="font-medium text-primary">
              Você tem {pendingChanges.size} alteração(ões) não salva(s)
            </p>
            <p className="text-sm text-muted-foreground">
              Os produtos serão atualizados automaticamente no preview.
            </p>
          </div>
          <Button onClick={saveAllChanges} className="ml-4">
            <Save className="w-4 h-4 mr-2" />
            Salvar Todas
          </Button>
        </div>
      )}

      {/* Section Title */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Configurações da Seção
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="section_title">Título da Seção</Label>
            <Input
              id="section_title"
              value={fieldValues['section_title'] || ''}
              onChange={(e) => handleFieldChange('section_title', e.target.value)}
              onBlur={() => handleFieldBlur('section_title')}
              placeholder="Ex: Produtos em Destaque"
              className={`transition-colors ${pendingChanges.has('section_title') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="section_subtitle">Subtítulo (Opcional)</Label>
            <Input
              id="section_subtitle"
              value={fieldValues['section_subtitle'] || ''}
              onChange={(e) => handleFieldChange('section_subtitle', e.target.value)}
              onBlur={() => handleFieldBlur('section_subtitle')}
              placeholder="Descrição da seção"
              className={`transition-colors ${pendingChanges.has('section_subtitle') ? 'border-primary' : ''}`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Product Selection */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Seleção de Produtos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="collection_id">Coleção de Produtos</Label>
            <Select
              value={fieldValues['collection_id'] || ''}
              onValueChange={(value) => {
                handleFieldChange('collection_id', value);
                handleFieldSave('collection_id');
              }}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder={loading ? "Carregando..." : "Selecione uma coleção"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Produtos</SelectItem>
                {collections.map((collection) => (
                  <SelectItem key={collection.id} value={collection.id}>
                    {collection.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="products_limit">Número de Produtos</Label>
              <Select
                value={fieldValues['products_limit'] || '8'}
                onValueChange={(value) => {
                  handleFieldChange('products_limit', value);
                  handleFieldSave('products_limit');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Quantidade" />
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

            <div className="space-y-3">
              <Label htmlFor="sort_order">Ordenação</Label>
              <Select
                value={fieldValues['sort_order'] || 'featured'}
                onValueChange={(value) => {
                  handleFieldChange('sort_order', value);
                  handleFieldSave('sort_order');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Destaque</SelectItem>
                  <SelectItem value="newest">Mais Novos</SelectItem>
                  <SelectItem value="price_low">Menor Preço</SelectItem>
                  <SelectItem value="price_high">Maior Preço</SelectItem>
                  <SelectItem value="name">Nome A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Layout Settings */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Grid3X3 className="w-5 h-5" />
            Layout e Apresentação
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="layout_style">Estilo do Layout</Label>
            <Select
              value={fieldValues['layout_style'] || 'grid-4'}
              onValueChange={(value) => {
                handleFieldChange('layout_style', value);
                handleFieldSave('layout_style');
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Escolha o layout" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="grid-2">Grade 2 colunas</SelectItem>
                <SelectItem value="grid-3">Grade 3 colunas</SelectItem>
                <SelectItem value="grid-4">Grade 4 colunas</SelectItem>
                <SelectItem value="carousel">Carrossel</SelectItem>
                <SelectItem value="list">Lista Vertical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show_prices">Mostrar Preços</Label>
                <p className="text-xs text-muted-foreground">Exibir valores dos produtos</p>
              </div>
              <Switch
                id="show_prices"
                checked={fieldValues['show_prices'] !== 'false'}
                onCheckedChange={(checked) => {
                  handleFieldChange('show_prices', checked ? 'true' : 'false');
                  handleFieldSave('show_prices');
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show_discount">Mostrar Descontos</Label>
                <p className="text-xs text-muted-foreground">Destacar produtos em promoção</p>
              </div>
              <Switch
                id="show_discount"
                checked={fieldValues['show_discount'] !== 'false'}
                onCheckedChange={(checked) => {
                  handleFieldChange('show_discount', checked ? 'true' : 'false');
                  handleFieldSave('show_discount');
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show_add_to_cart">Botão "Adicionar"</Label>
                <p className="text-xs text-muted-foreground">Mostrar botão de adicionar ao carrinho</p>
              </div>
              <Switch
                id="show_add_to_cart"
                checked={fieldValues['show_add_to_cart'] !== 'false'}
                onCheckedChange={(checked) => {
                  handleFieldChange('show_add_to_cart', checked ? 'true' : 'false');
                  handleFieldSave('show_add_to_cart');
                }}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="show_quick_view">Visualização Rápida</Label>
                <p className="text-xs text-muted-foreground">Permitir preview sem sair da página</p>
              </div>
              <Switch
                id="show_quick_view"
                checked={fieldValues['show_quick_view'] !== 'false'}
                onCheckedChange={(checked) => {
                  handleFieldChange('show_quick_view', checked ? 'true' : 'false');
                  handleFieldSave('show_quick_view');
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Visual Customization */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Personalização Visual
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="spacing">Espaçamento</Label>
              <Select
                value={fieldValues['spacing'] || 'normal'}
                onValueChange={(value) => {
                  handleFieldChange('spacing', value);
                  handleFieldSave('spacing');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Espaçamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tight">Compacto</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="loose">Espaçoso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label htmlFor="accent_color">Cor de Destaque</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="accent_color"
                  type="color"
                  value={fieldValues['accent_color'] || '#6BA14A'}
                  onChange={(e) => handleFieldChange('accent_color', e.target.value)}
                  onBlur={() => handleFieldBlur('accent_color')}
                  className="w-16 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={fieldValues['accent_color'] || '#6BA14A'}
                  onChange={(e) => handleFieldChange('accent_color', e.target.value)}
                  onBlur={() => handleFieldBlur('accent_color')}
                  placeholder="#6BA14A"
                  className={`flex-1 transition-colors ${pendingChanges.has('accent_color') ? 'border-primary' : ''}`}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};