import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUpload } from '@/components/ImageUpload';
import { 
  Image, 
  Type, 
  Link2, 
  Monitor,
  Settings,
  Save,
  Zap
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

interface HeroSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const HeroSectionEditor = ({ section, onFieldUpdate }: HeroSectionEditorProps) => {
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

  const getFieldByKey = (key: string) => {
    return section.content_fields?.find(field => field.field_key === key);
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
              As alterações serão aplicadas no preview em tempo real.
            </p>
          </div>
          <Button onClick={saveAllChanges} className="ml-4">
            <Save className="w-4 h-4 mr-2" />
            Salvar Todas
          </Button>
        </div>
      )}

      {/* Hero Image */}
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
              value={fieldValues['hero_image'] || ''}
              onChange={(url) => {
                handleFieldChange('hero_image', url);
                setTimeout(() => handleFieldSave('hero_image'), 500);
              }}
              label="Imagem Principal do Hero"
              placeholder="URL da imagem de fundo"
            />
            <p className="text-xs text-muted-foreground">
              Recomendado: 1920x1080px para melhor qualidade em desktop
            </p>
          </div>

          <div className="space-y-3">
            <Label htmlFor="hero_height">Altura do Hero</Label>
            <Select
              value={fieldValues['hero_height'] || '60vh'}
              onValueChange={(value) => {
                handleFieldChange('hero_height', value);
                handleFieldSave('hero_height');
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a altura" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="50vh">Baixo (50vh)</SelectItem>
                <SelectItem value="60vh">Médio (60vh)</SelectItem>
                <SelectItem value="70vh">Alto (70vh)</SelectItem>
                <SelectItem value="80vh">Muito Alto (80vh)</SelectItem>
                <SelectItem value="100vh">Tela Cheia (100vh)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Hero Content */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Type className="w-5 h-5" />
            Conteúdo Principal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="hero_title">Título Principal</Label>
            <Textarea
              id="hero_title"
              value={fieldValues['hero_title'] || ''}
              onChange={(e) => handleFieldChange('hero_title', e.target.value)}
              onBlur={() => handleFieldBlur('hero_title')}
              placeholder="Título impactante para o hero"
              className={`min-h-[100px] transition-colors ${pendingChanges.has('hero_title') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="hero_subtitle">Subtítulo</Label>
            <Textarea
              id="hero_subtitle"
              value={fieldValues['hero_subtitle'] || ''}
              onChange={(e) => handleFieldChange('hero_subtitle', e.target.value)}
              onBlur={() => handleFieldBlur('hero_subtitle')}
              placeholder="Descrição complementar"
              className={`min-h-[80px] transition-colors ${pendingChanges.has('hero_subtitle') ? 'border-primary' : ''}`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Call to Action */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Link2 className="w-5 h-5" />
            Botão de Ação
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="button_text">Texto do Botão</Label>
              <Input
                id="button_text"
                value={fieldValues['button_text'] || ''}
                onChange={(e) => handleFieldChange('button_text', e.target.value)}
                onBlur={() => handleFieldBlur('button_text')}
                placeholder="Ex: Ver Produtos"
                className={`transition-colors ${pendingChanges.has('button_text') ? 'border-primary' : ''}`}
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="button_link">Link do Botão</Label>
              <Input
                id="button_link"
                type="url"
                value={fieldValues['button_link'] || ''}
                onChange={(e) => handleFieldChange('button_link', e.target.value)}
                onBlur={() => handleFieldBlur('button_link')}
                placeholder="/produtos"
                className={`transition-colors ${pendingChanges.has('button_link') ? 'border-primary' : ''}`}
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="button_style">Estilo do Botão</Label>
            <Select
              value={fieldValues['button_style'] || 'primary'}
              onValueChange={(value) => {
                handleFieldChange('button_style', value);
                handleFieldSave('button_style');
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o estilo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">Primário</SelectItem>
                <SelectItem value="secondary">Secundário</SelectItem>
                <SelectItem value="outline">Contorno</SelectItem>
                <SelectItem value="ghost">Transparente</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Animation Settings */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Animações
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="animation_speed">Velocidade de Transição</Label>
              <Select
                value={fieldValues['animation_speed'] || 'normal'}
                onValueChange={(value) => {
                  handleFieldChange('animation_speed', value);
                  handleFieldSave('animation_speed');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Velocidade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="slow">Lento (3s)</SelectItem>
                  <SelectItem value="normal">Normal (2s)</SelectItem>
                  <SelectItem value="fast">Rápido (1s)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label htmlFor="autoplay">Reprodução Automática</Label>
              <Select
                value={fieldValues['autoplay'] || 'true'}
                onValueChange={(value) => {
                  handleFieldChange('autoplay', value);
                  handleFieldSave('autoplay');
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Autoplay" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Habilitado</SelectItem>
                  <SelectItem value="false">Desabilitado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};