import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MediaUpload } from '@/components/MediaUpload';
import { 
  Save, 
  RotateCcw, 
  Eye, 
  EyeOff,
  Type,
  Image as ImageIcon,
  Palette,
  Link as LinkIcon,
  ToggleLeft,
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  parent_section: string | null;
  sort_order: number;
  is_active: boolean;
}

interface ContentField {
  id: string;
  section_id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_description: string | null;
  is_required: boolean;
  sort_order: number;
}

interface ContentData {
  id?: string;
  section_id: string;
  field_key: string;
  value: string;
  media_url?: string;
  alt_text?: string;
  link_url?: string;
  is_active: boolean;
}

interface ContentEditorProps {
  section: SiteSection;
  fields: ContentField[];
  contentData: ContentData[];
  onSave: (sectionId: string, fieldKey: string, data: Partial<ContentData>) => Promise<void>;
  onClose: () => void;
}

export const ContentEditor = ({ section, fields, contentData, onSave, onClose }: ContentEditorProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<{ [key: string]: any }>({});
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    // Initialize form data with existing content
    const initialData: { [key: string]: any } = {};
    
    fields.forEach(field => {
      const existingContent = contentData.find(
        content => content.section_id === section.id && content.field_key === field.field_key
      );
      
      if (existingContent) {
        initialData[field.field_key] = {
          value: existingContent.value || '',
          media_url: existingContent.media_url || '',
          alt_text: existingContent.alt_text || '',
          link_url: existingContent.link_url || '',
          is_active: existingContent.is_active ?? true
        };
      } else {
        // Set default values based on field type
        initialData[field.field_key] = {
          value: field.field_type === 'boolean' ? false : '',
          media_url: '',
          alt_text: '',
          link_url: '',
          is_active: true
        };
      }
    });
    
    setFormData(initialData);
  }, [section, fields, contentData]);

  const updateFieldValue = (fieldKey: string, updates: Partial<any>) => {
    setFormData(prev => ({
      ...prev,
      [fieldKey]: {
        ...prev[fieldKey],
        ...updates
      }
    }));
    setHasChanges(true);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    
    try {
      // Save each field's data
      for (const field of fields) {
        const fieldData = formData[field.field_key];
        if (fieldData) {
          await onSave(section.id, field.field_key, fieldData);
        }
      }
      
      setHasChanges(false);
      toast({
        title: "Sucesso",
        description: `Conteúdo de "${section.section_title}" salvo com sucesso`,
      });
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar conteúdo",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const getFieldIcon = (fieldType: string) => {
    switch (fieldType) {
      case 'text': return Type;
      case 'textarea': return FileText;
      case 'image': return ImageIcon;
      case 'color': return Palette;
      case 'url': return LinkIcon;
      case 'boolean': return ToggleLeft;
      default: return Type;
    }
  };

  const renderField = (field: ContentField) => {
    const FieldIcon = getFieldIcon(field.field_type);
    const fieldData = formData[field.field_key] || {};

    return (
      <div key={field.id} className="space-y-3">
        {/* Field Header */}
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-muted">
            <FieldIcon className="w-3 h-3" />
          </div>
          <Label className="text-sm font-medium">{field.field_label}</Label>
          {field.is_required && (
            <Badge variant="outline" className="text-xs px-1 py-0">
              Obrigatório
            </Badge>
          )}
        </div>

        {field.field_description && (
          <p className="text-xs text-muted-foreground">{field.field_description}</p>
        )}

        {/* Field Input */}
        <div className="space-y-2">
          {field.field_type === 'text' && (
            <Input
              value={fieldData.value || ''}
              onChange={(e) => updateFieldValue(field.field_key, { value: e.target.value })}
              placeholder={`Digite ${field.field_label.toLowerCase()}`}
            />
          )}

          {field.field_type === 'textarea' && (
            <Textarea
              value={fieldData.value || ''}
              onChange={(e) => updateFieldValue(field.field_key, { value: e.target.value })}
              placeholder={`Digite ${field.field_label.toLowerCase()}`}
              rows={3}
            />
          )}

          {field.field_type === 'color' && (
            <div className="flex gap-2">
              <Input
                type="color"
                value={fieldData.value || '#000000'}
                onChange={(e) => updateFieldValue(field.field_key, { value: e.target.value })}
                className="w-16 h-10"
              />
              <Input
                value={fieldData.value || ''}
                onChange={(e) => updateFieldValue(field.field_key, { value: e.target.value })}
                placeholder="#000000"
                className="flex-1"
              />
            </div>
          )}

          {field.field_type === 'url' && (
            <div className="space-y-2">
              <Input
                type="url"
                value={fieldData.link_url || ''}
                onChange={(e) => updateFieldValue(field.field_key, { link_url: e.target.value })}
                placeholder="https://exemplo.com"
              />
              <Input
                value={fieldData.value || ''}
                onChange={(e) => updateFieldValue(field.field_key, { value: e.target.value })}
                placeholder="Texto do link (opcional)"
              />
            </div>
          )}

          {field.field_type === 'image' && (
            <div className="space-y-3">
              <MediaUpload
                value={fieldData.media_url || ''}
                onChange={(url) => updateFieldValue(field.field_key, { media_url: url })}
                label="Imagem"
                placeholder="URL da imagem ou faça upload"
              />
              {fieldData.media_url && (
                <Input
                  value={fieldData.alt_text || ''}
                  onChange={(e) => updateFieldValue(field.field_key, { alt_text: e.target.value })}
                  placeholder="Texto alternativo da imagem"
                />
              )}
            </div>
          )}

          {field.field_type === 'boolean' && (
            <div className="flex items-center space-x-2">
              <Switch
                checked={fieldData.value || false}
                onCheckedChange={(checked) => updateFieldValue(field.field_key, { value: checked })}
              />
              <span className="text-sm">{fieldData.value ? 'Ativo' : 'Inativo'}</span>
            </div>
          )}

          {/* Active/Inactive toggle for all fields */}
          <div className="flex items-center justify-between pt-1 border-t border-muted">
            <span className="text-xs text-muted-foreground">Status do campo:</span>
            <div className="flex items-center space-x-2">
              <Switch
                checked={fieldData.is_active ?? true}
                onCheckedChange={(checked) => updateFieldValue(field.field_key, { is_active: checked })}
              />
              <span className="text-xs">
                {fieldData.is_active ?? true ? (
                  <>
                    <Eye className="w-3 h-3 inline mr-1" />
                    Visível
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3 h-3 inline mr-1" />
                    Oculto
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="mt-3">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Editando: {section.section_title}</CardTitle>
            <CardDescription>
              Configure o conteúdo de {fields.length} campo{fields.length !== 1 ? 's' : ''}
            </CardDescription>
          </div>
          {hasChanges && (
            <Badge variant="outline" className="text-amber-600 border-amber-200">
              Alterações não salvas
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Fields */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {fields.map(field => (
            <div key={field.id}>
              {renderField(field)}
            </div>
          ))}
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={onClose}>
            Fechar Editor
          </Button>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                // Reset to original values
                const initialData: { [key: string]: any } = {};
                fields.forEach(field => {
                  const existingContent = contentData.find(
                    content => content.section_id === section.id && content.field_key === field.field_key
                  );
                  if (existingContent) {
                    initialData[field.field_key] = {
                      value: existingContent.value || '',
                      media_url: existingContent.media_url || '',
                      alt_text: existingContent.alt_text || '',
                      link_url: existingContent.link_url || '',
                      is_active: existingContent.is_active ?? true
                    };
                  }
                });
                setFormData(initialData);
                setHasChanges(false);
              }}
              disabled={!hasChanges}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Resetar
            </Button>
            
            <Button 
              onClick={handleSaveAll} 
              disabled={saving || !hasChanges}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Tudo
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};