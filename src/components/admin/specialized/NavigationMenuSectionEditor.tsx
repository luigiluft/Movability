import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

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
  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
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

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview da Navegação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-4 bg-background">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-medium">🔍 Coleções</span>
            </div>
            
            <div className={`flex gap-2 ${getFieldValue('scroll_enabled') === 'true' ? 'overflow-x-auto' : 'flex-wrap'}`}>
              {getFieldValue('show_all_collections') === 'true' && (
                <button className="px-3 py-1 bg-primary text-primary-foreground rounded text-sm whitespace-nowrap">
                  Todos
                </button>
              )}
              
              {/* Mock collection buttons */}
              {Array.from({ length: parseInt(getFieldValue('max_items_display')) || 8 }).map((_, index) => (
                <button 
                  key={index}
                  className="px-3 py-1 border rounded text-sm whitespace-nowrap"
                >
                  Coleção {index + 1}
                </button>
              ))}
            </div>
            
            {getFieldValue('scroll_enabled') === 'true' && (
              <p className="text-xs text-muted-foreground mt-2">
                ← Deslize para ver mais coleções →
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};