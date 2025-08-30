import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeroSectionEditor } from './specialized/HeroSectionEditor';
import { ProductsSectionEditor } from './specialized/ProductsSectionEditor';
import { ContentSectionEditor } from './specialized/ContentSectionEditor';
import { 
  Type, 
  Image, 
  Palette, 
  Globe, 
  Hash,
  ToggleLeft,
  Save,
  Eye
} from 'lucide-react';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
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

interface LiveSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const LiveSectionEditor = ({ section, onFieldUpdate }: LiveSectionEditorProps) => {
  // Check if we should use specialized editor
  const sectionType = section.section_type?.toLowerCase();
  
  if (sectionType === 'hero') {
    return <HeroSectionEditor section={section} onFieldUpdate={onFieldUpdate} />;
  }
  
  if (sectionType === 'products' || sectionType === 'featured_products') {
    return <ProductsSectionEditor section={section} onFieldUpdate={onFieldUpdate} />;
  }
  
  if (sectionType === 'content' || sectionType === 'about' || sectionType === 'text') {
    return <ContentSectionEditor section={section} onFieldUpdate={onFieldUpdate} />;
  }

  // Fallback to generic editor for other section types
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

  const getFieldIcon = (fieldType: string) => {
    switch (fieldType) {
      case 'text':
      case 'textarea':
        return Type;
      case 'image':
        return Image;
      case 'color':
        return Palette;
      case 'url':
        return Globe;
      case 'number':
        return Hash;
      case 'boolean':
        return ToggleLeft;
      default:
        return Type;
    }
  };

  const renderField = (field: ContentField) => {
    const Icon = getFieldIcon(field.field_type);
    const hasChanges = pendingChanges.has(field.field_key);
    const value = fieldValues[field.field_key] || '';

    return (
      <div key={field.id} className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-muted-foreground" />
            <Label htmlFor={field.field_key} className="font-medium">
              {field.field_label}
            </Label>
            {field.is_required && (
              <Badge variant="secondary" className="text-xs">
                Obrigatório
              </Badge>
            )}
          </div>
          {hasChanges && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleFieldSave(field.field_key)}
              className="h-6 px-2 text-xs"
            >
              <Save className="w-3 h-3 mr-1" />
              Salvar
            </Button>
          )}
        </div>

        {field.field_type === 'textarea' ? (
          <Textarea
            id={field.field_key}
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
            onBlur={() => handleFieldBlur(field.field_key)}
            placeholder={field.field_description || `Digite o ${field.field_label.toLowerCase()}`}
            className={`min-h-[120px] transition-colors ${hasChanges ? 'border-primary' : ''}`}
          />
        ) : field.field_type === 'color' ? (
          <div className="flex items-center gap-2">
            <Input
              id={field.field_key}
              type="color"
              value={value || '#000000'}
              onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
              onBlur={() => handleFieldBlur(field.field_key)}
              className="w-16 h-10 p-1 cursor-pointer"
            />
            <Input
              value={value}
              onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
              onBlur={() => handleFieldBlur(field.field_key)}
              placeholder="#000000"
              className={`flex-1 transition-colors ${hasChanges ? 'border-primary' : ''}`}
            />
          </div>
        ) : field.field_type === 'number' ? (
          <Input
            id={field.field_key}
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
            onBlur={() => handleFieldBlur(field.field_key)}
            placeholder={field.field_description || '0'}
            className={`transition-colors ${hasChanges ? 'border-primary' : ''}`}
          />
        ) : (
          <Input
            id={field.field_key}
            type={field.field_type === 'url' ? 'url' : 'text'}
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
            onBlur={() => handleFieldBlur(field.field_key)}
            placeholder={field.field_description || `Digite o ${field.field_label.toLowerCase()}`}
            className={`transition-colors ${hasChanges ? 'border-primary' : ''}`}
          />
        )}

        {field.field_description && (
          <p className="text-xs text-muted-foreground">{field.field_description}</p>
        )}
      </div>
    );
  };

  const groupFields = () => {
    const fields = section.content_fields || [];
    const groups: Record<string, ContentField[]> = {
      content: [],
      visual: [],
      media: [],
      other: []
    };

    fields.forEach(field => {
      if (field.field_type === 'text' || field.field_type === 'textarea') {
        groups.content.push(field);
      } else if (field.field_type === 'color') {
        groups.visual.push(field);
      } else if (field.field_type === 'image' || field.field_type === 'url') {
        groups.media.push(field);
      } else {
        groups.other.push(field);
      }
    });

    return groups;
  };

  const groupedFields = groupFields();
  const hasAnyChanges = pendingChanges.size > 0;

  if (!section.content_fields || section.content_fields.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <Eye className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-2">Seção sem campos editáveis</h3>
        <p className="text-sm text-muted-foreground">
          Esta seção não possui campos de conteúdo configurados para edição.
        </p>
      </div>
    );
  }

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
              As alterações serão salvas automaticamente ao sair do campo ou você pode salvar todas agora.
            </p>
          </div>
          <Button onClick={saveAllChanges} className="ml-4">
            <Save className="w-4 h-4 mr-2" />
            Salvar Todas
          </Button>
        </div>
      )}

      {/* Content Fields */}
      {groupedFields.content.length > 0 && (
        <Card>
          <CardHeader className="pb-6">
            <CardTitle className="text-lg flex items-center gap-2">
              <Type className="w-4 h-4" />
              Conteúdo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {groupedFields.content.map(renderField)}
          </CardContent>
        </Card>
      )}

      {/* Visual Fields */}
      {groupedFields.visual.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Aparência
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {groupedFields.visual.map(renderField)}
          </CardContent>
        </Card>
      )}

      {/* Media Fields */}
      {groupedFields.media.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Image className="w-4 h-4" />
              Mídia & Links
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {groupedFields.media.map(renderField)}
          </CardContent>
        </Card>
      )}

      {/* Other Fields */}
      {groupedFields.other.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Hash className="w-4 h-4" />
              Configurações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {groupedFields.other.map(renderField)}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
