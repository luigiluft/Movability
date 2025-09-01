import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Save, Upload, Palette, Type, Image } from 'lucide-react';
import { MediaUpload } from '../MediaUpload';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  content_fields?: ContentField[];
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

interface SectionEditorProps {
  section: SiteSection;
  onUpdate: () => void;
}

export const SectionEditor = ({ section, onUpdate }: SectionEditorProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});

  useEffect(() => {
    // Initialize field values
    const initialValues: Record<string, string> = {};
    section.content_fields?.forEach(field => {
      initialValues[field.field_key] = field.field_value || '';
    });
    setFieldValues(initialValues);
  }, [section]);

  const updateFieldValue = (fieldKey: string, value: string) => {
    setFieldValues(prev => ({ ...prev, [fieldKey]: value }));
  };

  const saveSection = async () => {
    setLoading(true);
    try {
      // Update each content field directly to published site_content  
      await Promise.all(
        Object.entries(fieldValues).map(([fieldKey, fieldValue]) => 
          supabase
            .from('site_content')
            .upsert({
              key: `${section.section_key}_${fieldKey}`,
              value: fieldValue,
              field_key: fieldKey,
              section: section.section_key,
              is_active: true
            }, { 
              onConflict: 'key'
            })
        )
      );

      toast({
        title: '✓ Publicado',
        description: `${section.section_title} salva e ao vivo no site.`,
      });

      onUpdate();
    } catch (error) {
      console.error('Error saving section:', error);
      toast({
        title: 'Erro ao salvar',
        description: 'Não foi possível salvar as alterações.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field: ContentField) => {
    const value = fieldValues[field.field_key] || '';

    switch (field.field_type) {
      case 'text':
        return (
          <Input
            value={value}
            onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
            placeholder={field.field_description || field.field_label}
          />
        );

      case 'textarea':
        return (
          <Textarea
            value={value}
            onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
            placeholder={field.field_description || field.field_label}
            rows={3}
          />
        );

      case 'color':
        return (
          <div className="flex gap-2">
            <Input
              type="color"
              value={value || '#000000'}
              onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
              className="w-16 h-10 p-1"
            />
            <Input
              value={value}
              onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
              placeholder="#000000"
              className="flex-1"
            />
          </div>
        );

      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={value === 'true'}
              onCheckedChange={(checked) => updateFieldValue(field.field_key, checked.toString())}
            />
            <Label className="text-sm text-muted-foreground">
              {value === 'true' ? 'Ativado' : 'Desativado'}
            </Label>
          </div>
        );

      case 'image':
        return (
          <div className="space-y-3">
            <Input
              value={value}
              onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
              placeholder="URL da imagem ou deixe vazio para upload"
            />
            <div className="border-2 border-dashed border-muted rounded-lg p-4">
            <MediaUpload
              value={value}
              onChange={(url) => updateFieldValue(field.field_key, url)}
              label=""
              placeholder="URL da imagem ou faça upload"
            />
            </div>
            {value && (
              <div className="mt-2">
                <img 
                  src={value} 
                  alt={field.field_label}
                  className="h-20 object-contain border rounded"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        );

      case 'number':
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
            placeholder={field.field_description || field.field_label}
          />
        );

      case 'url':
        return (
          <Input
            type="url"
            value={value}
            onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
            placeholder={field.field_description || "https://exemplo.com"}
          />
        );

      default:
        return (
          <Input
            value={value}
            onChange={(e) => updateFieldValue(field.field_key, e.target.value)}
            placeholder={field.field_description || field.field_label}
          />
        );
    }
  };

  const getFieldIcon = (fieldType: string) => {
    switch (fieldType) {
      case 'color': return Palette;
      case 'image': return Image;
      case 'textarea': return Type;
      default: return Type;
    }
  };

  const groupedFields = section.content_fields?.reduce((groups, field) => {
    const group = field.field_key.includes('color') || field.field_key.includes('background') ? 'visual' :
                  field.field_key.includes('image') || field.field_key.includes('logo') ? 'media' : 'content';
    
    if (!groups[group]) groups[group] = [];
    groups[group].push(field);
    return groups;
  }, {} as Record<string, ContentField[]>) || {};

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{section.section_title}</h3>
          <p className="text-sm text-muted-foreground capitalize">
            Tipo: {section.section_type}
          </p>
        </div>
        <Button onClick={saveSection} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Salvando...' : 'Salvar'}
        </Button>
      </div>

      {/* Content Fields */}
      {Object.entries(groupedFields).map(([groupName, fields]) => (
        <Card key={groupName}>
          <CardHeader>
            <CardTitle className="text-base capitalize flex items-center gap-2">
              {groupName === 'visual' && <Palette className="h-4 w-4" />}
              {groupName === 'media' && <Image className="h-4 w-4" />}
              {groupName === 'content' && <Type className="h-4 w-4" />}
              {groupName === 'visual' ? 'Visual' : 
               groupName === 'media' ? 'Mídia' : 'Conteúdo'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.sort((a, b) => a.sort_order - b.sort_order).map((field) => {
              const FieldIcon = getFieldIcon(field.field_type);
              
              return (
                <div key={field.id} className="space-y-2">
                  <Label 
                    htmlFor={field.field_key}
                    className="flex items-center gap-2 font-medium"
                  >
                    <FieldIcon className="h-3 w-3" />
                    {field.field_label}
                    {field.is_required && <span className="text-destructive">*</span>}
                  </Label>
                  
                  {renderField(field)}
                  
                  {field.field_description && (
                    <p className="text-xs text-muted-foreground">
                      {field.field_description}
                    </p>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}

      {section.content_fields?.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Type className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">
                Nenhum campo configurado para esta seção
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <div className="flex justify-end pt-4 border-t">
        <Button onClick={saveSection} disabled={loading} size="lg">
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </div>
    </div>
  );
};