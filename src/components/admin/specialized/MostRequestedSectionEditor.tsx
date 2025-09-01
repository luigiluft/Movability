import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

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
  const getFieldValue = (fieldKey: string) => {
    return section.content_fields?.find(f => f.field_key === fieldKey)?.field_value || '';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configurações da Seção "Mais Solicitados"</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title Settings */}
          <div>
            <Label htmlFor="title">Título da Seção</Label>
            <Input
              id="title"
              value={getFieldValue('title')}
              onChange={(e) => onFieldUpdate(section.section_key, 'title', e.target.value)}
              placeholder="Mais Solicitados"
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
                placeholder="Ver Bikes Mais Solicitadas →"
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

          {/* Display Settings */}
          <div className="space-y-4">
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

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview da Seção</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-6 bg-background">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {getFieldValue('title') || 'Mais Solicitados'}
              </h2>
              {getFieldValue('button_text') && (
                <button className="text-primary font-semibold hover:text-primary/80">
                  {getFieldValue('button_text')}
                </button>
              )}
            </div>

            {getFieldValue('show_collection_nav') === 'true' && (
              <div className="mb-6 p-3 bg-muted rounded">
                <p className="text-sm text-muted-foreground">🔍 Navegação de Coleções</p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: Math.min(parseInt(getFieldValue('products_limit')) || 6, 6) }).map((_, index) => (
                <div key={index} className="aspect-square bg-muted rounded flex items-center justify-center">
                  <span className="text-muted-foreground text-sm">Produto {index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};