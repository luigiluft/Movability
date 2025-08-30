import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ImageUpload } from '@/components/ImageUpload';
import { 
  Type, 
  Image, 
  Palette,
  Settings,
  Save,
  AlignLeft,
  AlignCenter,
  AlignRight
} from 'lucide-react';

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

interface ContentSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const ContentSectionEditor = ({ section, onFieldUpdate }: ContentSectionEditorProps) => {
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() => {
    const initialValues: Record<string, string> = {};
    section.content_fields?.forEach(field => {
      initialValues[field.field_key] = field.field_value || '';
    });
    return initialValues;
  });

  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());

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
              O conteúdo será atualizado no preview automaticamente.
            </p>
          </div>
          <Button onClick={saveAllChanges} className="ml-4">
            <Save className="w-4 h-4 mr-2" />
            Salvar Todas
          </Button>
        </div>
      )}

      {/* Content Text */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Type className="w-5 h-5" />
            Conteúdo de Texto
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
              placeholder="Título principal da seção"
              className={`transition-colors ${pendingChanges.has('section_title') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="section_subtitle">Subtítulo</Label>
            <Input
              id="section_subtitle"
              value={fieldValues['section_subtitle'] || ''}
              onChange={(e) => handleFieldChange('section_subtitle', e.target.value)}
              onBlur={() => handleFieldBlur('section_subtitle')}
              placeholder="Subtítulo ou descrição curta"
              className={`transition-colors ${pendingChanges.has('section_subtitle') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="section_content">Conteúdo Principal</Label>
            <Textarea
              id="section_content"
              value={fieldValues['section_content'] || ''}
              onChange={(e) => handleFieldChange('section_content', e.target.value)}
              onBlur={() => handleFieldBlur('section_content')}
              placeholder="Conteúdo detalhado da seção"
              className={`min-h-[150px] transition-colors ${pendingChanges.has('section_content') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="text_alignment">Alinhamento do Texto</Label>
            <Select
              value={fieldValues['text_alignment'] || 'left'}
              onValueChange={(value) => {
                handleFieldChange('text_alignment', value);
                handleFieldSave('text_alignment');
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Alinhamento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left">
                  <div className="flex items-center gap-2">
                    <AlignLeft className="w-4 h-4" />
                    Esquerda
                  </div>
                </SelectItem>
                <SelectItem value="center">
                  <div className="flex items-center gap-2">
                    <AlignCenter className="w-4 h-4" />
                    Centro
                  </div>
                </SelectItem>
                <SelectItem value="right">
                  <div className="flex items-center gap-2">
                    <AlignRight className="w-4 h-4" />
                    Direita
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Background Image */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Image className="w-5 h-5" />
            Imagem de Fundo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <ImageUpload
              value={fieldValues['background_image'] || ''}
              onChange={(url) => {
                handleFieldChange('background_image', url);
                setTimeout(() => handleFieldSave('background_image'), 500);
              }}
              label="Imagem de Fundo (Opcional)"
              placeholder="URL da imagem de fundo da seção"
            />
            <p className="text-xs text-muted-foreground">
              Deixe vazio para usar apenas cor de fundo sólida
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="background_position">Posição da Imagem</Label>
              <Select
                value={fieldValues['background_position'] || 'center'}
                onValueChange={(value) => {
                  handleFieldChange('background_position', value);
                  handleFieldSave('background_position');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Posição" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="top">Topo</SelectItem>
                  <SelectItem value="center">Centro</SelectItem>
                  <SelectItem value="bottom">Inferior</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label htmlFor="background_size">Tamanho da Imagem</Label>
              <Select
                value={fieldValues['background_size'] || 'cover'}
                onValueChange={(value) => {
                  handleFieldChange('background_size', value);
                  handleFieldSave('background_size');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tamanho" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cover">Cobrir</SelectItem>
                  <SelectItem value="contain">Conter</SelectItem>
                  <SelectItem value="auto">Automático</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Visual Styling */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Estilo Visual
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="background_color">Cor de Fundo</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="background_color"
                  type="color"
                  value={fieldValues['background_color'] || '#ffffff'}
                  onChange={(e) => handleFieldChange('background_color', e.target.value)}
                  onBlur={() => handleFieldBlur('background_color')}
                  className="w-16 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={fieldValues['background_color'] || '#ffffff'}
                  onChange={(e) => handleFieldChange('background_color', e.target.value)}
                  onBlur={() => handleFieldBlur('background_color')}
                  placeholder="#ffffff"
                  className={`flex-1 transition-colors ${pendingChanges.has('background_color') ? 'border-primary' : ''}`}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="text_color">Cor do Texto</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="text_color"
                  type="color"
                  value={fieldValues['text_color'] || '#000000'}
                  onChange={(e) => handleFieldChange('text_color', e.target.value)}
                  onBlur={() => handleFieldBlur('text_color')}
                  className="w-16 h-10 p-1 cursor-pointer"
                />
                <Input
                  value={fieldValues['text_color'] || '#000000'}
                  onChange={(e) => handleFieldChange('text_color', e.target.value)}
                  onBlur={() => handleFieldBlur('text_color')}
                  placeholder="#000000"
                  className={`flex-1 transition-colors ${pendingChanges.has('text_color') ? 'border-primary' : ''}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="padding">Espaçamento Interno</Label>
              <Select
                value={fieldValues['padding'] || 'normal'}
                onValueChange={(value) => {
                  handleFieldChange('padding', value);
                  handleFieldSave('padding');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Padding" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Pequeno</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="large">Grande</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label htmlFor="border_radius">Bordas Arredondadas</Label>
              <Select
                value={fieldValues['border_radius'] || 'none'}
                onValueChange={(value) => {
                  handleFieldChange('border_radius', value);
                  handleFieldSave('border_radius');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Bordas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sem arredondamento</SelectItem>
                  <SelectItem value="small">Pequeno</SelectItem>
                  <SelectItem value="medium">Médio</SelectItem>
                  <SelectItem value="large">Grande</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="show_shadow">Sombra</Label>
              <p className="text-xs text-muted-foreground">Adicionar sombra à seção</p>
            </div>
            <Switch
              id="show_shadow"
              checked={fieldValues['show_shadow'] === 'true'}
              onCheckedChange={(checked) => {
                handleFieldChange('show_shadow', checked ? 'true' : 'false');
                handleFieldSave('show_shadow');
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};