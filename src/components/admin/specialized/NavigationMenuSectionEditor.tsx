import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { supabase } from '@/integrations/supabase/client';

interface NavigationMenuSectionEditorProps {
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

export const NavigationMenuSectionEditor = ({ section, onFieldUpdate }: NavigationMenuSectionEditorProps) => {
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('collections')
        .select('*')
        .order('sort_order');

      if (error) throw error;
      setCollections(data || []);
    } catch (error) {
      console.error('Error loading collections:', error);
      // Fallback to mock data
      setCollections([
        { id: 1, name: 'Mountain Bikes' },
        { id: 2, name: 'Speed' },
        { id: 3, name: 'Urbana' },
        { id: 4, name: 'Elétrica' },
        { id: 5, name: 'BMX' },
        { id: 6, name: 'Infantil' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configurações do Menu de Navegação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Show All Collections Setting */}
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="show_all_collections">Mostrar Botão "Todos"</Label>
              <p className="text-sm text-muted-foreground">Exibir opção para visualizar todos os produtos</p>
            </div>
            <Switch
              id="show_all_collections"
              checked={getFieldValue('show_all_collections') === 'true'}
              onCheckedChange={(checked) => 
                onFieldUpdate(section.section_key, 'show_all_collections', checked.toString())
              }
            />
          </div>

          <Separator />

          {/* Max Items Display */}
          <div>
            <Label htmlFor="max_items_display">Máximo de Itens Exibidos</Label>
            <Input
              id="max_items_display"
              type="number"
              value={getFieldValue('max_items_display')}
              onChange={(e) => onFieldUpdate(section.section_key, 'max_items_display', e.target.value)}
              placeholder="8"
              min="1"
              max="20"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Número máximo de coleções exibidas na navegação
            </p>
          </div>

          <Separator />

          {/* Scroll Settings */}
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="scroll_enabled">Scroll Horizontal</Label>
              <p className="text-sm text-muted-foreground">Permitir rolagem horizontal quando há muitos itens</p>
            </div>
            <Switch
              id="scroll_enabled"
              checked={getFieldValue('scroll_enabled') === 'true'}
              onCheckedChange={(checked) => 
                onFieldUpdate(section.section_key, 'scroll_enabled', checked.toString())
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
              ✨ As alterações aparecerão automaticamente no preview global abaixo
            </p>
            <p className="text-xs text-muted-foreground">
              {loading ? 'Carregando coleções...' : `${collections.length} coleções disponíveis`}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};