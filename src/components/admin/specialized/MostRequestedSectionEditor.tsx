import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface MostRequestedSectionEditorProps {
  section: {
    id: string;
    section_key: string;
    section_title: string;
    content_fields?: Array<{
      id: string;
      field_key: string;
      field_type: string;
      field_label: string;
      field_value: string;
      field_description?: string;
      sort_order: number;
    }>;
  };
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const MostRequestedSectionEditor = ({ section, onFieldUpdate }: MostRequestedSectionEditorProps) => {
  const [collections, setCollections] = useState<Array<{id: string, name: string}>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCollections = async () => {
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

    loadCollections();
  }, []);

  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configurações da Seção "Todos os Produtos"</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title Settings */}
          <div>
            <Label htmlFor="title">Título da Seção</Label>
            <Input
              id="title"
              value={getFieldValue('title')}
              onChange={(e) => onFieldUpdate(section.section_key, 'title', e.target.value)}
              placeholder="Todos os Produtos"
            />
          </div>

          <Separator />

          {/* Button Settings */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="button_text">Texto do Botão</Label>
              <Input
                id="button_text"
                value={getFieldValue('button_text')}
                onChange={(e) => onFieldUpdate(section.section_key, 'button_text', e.target.value)}
                placeholder="Ver Todos os Produtos →"
              />
            </div>

            <div>
              <Label htmlFor="button_link">Link do Botão</Label>
              <Input
                id="button_link"
                value={getFieldValue('button_link')}
                onChange={(e) => onFieldUpdate(section.section_key, 'button_link', e.target.value)}
                placeholder="/products"
              />
            </div>
          </div>

          <Separator />

          {/* Collection Selection */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="collection_id">Coleção de Produtos</Label>
              {loading ? (
                <div className="h-10 bg-muted animate-pulse rounded-md" />
              ) : (
                <Select 
                  value={getFieldValue('collection_id')} 
                  onValueChange={(value) => onFieldUpdate(section.section_key, 'collection_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma coleção" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos os Produtos (sem filtro)</SelectItem>
                    {collections.map((collection) => (
                      <SelectItem key={collection.id} value={collection.id}>
                        {collection.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <p className="text-sm text-muted-foreground mt-1">
                Escolha uma coleção específica ou deixe vazio para mostrar todos os produtos
              </p>
            </div>

            <div>
              <Label htmlFor="products_limit">Limite de Produtos</Label>
              <Input
                id="products_limit"
                type="number"
                value={getFieldValue('products_limit')}
                onChange={(e) => onFieldUpdate(section.section_key, 'products_limit', e.target.value)}
                placeholder="6"
                min="1"
                max="20"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Número de produtos exibidos na seção
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="show_collection_nav">Mostrar Navegação de Coleções</Label>
                <p className="text-sm text-muted-foreground">Exibir filtros de coleção na seção</p>
              </div>
              <Switch
                id="show_collection_nav"
                checked={getFieldValue('show_collection_nav') === 'true'}
                onCheckedChange={(checked) => 
                  onFieldUpdate(section.section_key, 'show_collection_nav', checked.toString())
                }
              />
            </div>

            <div>
              <Label htmlFor="background_color">Cor de Fundo</Label>
              <Input
                id="background_color"
                type="color"
                value={getFieldValue('background_color') !== 'transparent' ? getFieldValue('background_color') : '#ffffff'}
                onChange={(e) => onFieldUpdate(section.section_key, 'background_color', e.target.value)}
                className="h-10 w-20"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Cor de fundo da seção (deixe transparent para fundo padrão)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ✨ As alterações aparecerão automaticamente no preview global abaixo
            </p>
            <p className="text-xs text-muted-foreground">
              Seção configurada para mostrar {getFieldValue('products_limit') || '6'} produtos
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};