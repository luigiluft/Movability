import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
  Type, 
  Settings,
  Save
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

  // Render message if no content fields
  if (!section.content_fields || section.content_fields.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Settings className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Seção sem campos editáveis</h3>
          <p className="text-muted-foreground">
            Esta seção não possui campos de conteúdo configurados para edição.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Save All Button */}
      {hasAnyChanges && (
        <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <div>
            <p className="font-medium text-primary">
              {pendingChanges.size} alteração(ões) não salva(s)
            </p>
            <p className="text-sm text-muted-foreground">
              Clique para salvar todas as alterações de uma vez.
            </p>
          </div>
          <Button onClick={saveAllChanges} className="ml-4">
            <Save className="w-4 h-4 mr-2" />
            Salvar Todas
          </Button>
        </div>
      )}

      {/* Dynamic Content Fields */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Type className="w-5 h-5" />
            Conteúdo da Seção
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {section.content_fields.map((field) => (
            <div key={field.id} className="space-y-3">
              <Label htmlFor={field.field_key}>
                {field.field_label}
                {field.is_required && <span className="text-destructive ml-1">*</span>}
              </Label>
              
              {field.field_type === 'textarea' ? (
                <Textarea
                  id={field.field_key}
                  value={fieldValues[field.field_key] || ''}
                  onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                  onBlur={() => handleFieldBlur(field.field_key)}
                  placeholder={field.field_description || `Digite o ${field.field_label.toLowerCase()}`}
                  className={`min-h-[100px] transition-colors ${
                    pendingChanges.has(field.field_key) ? 'border-primary' : ''
                  }`}
                />
              ) : (
                <Input
                  id={field.field_key}
                  type={field.field_type === 'url' ? 'url' : 'text'}
                  value={fieldValues[field.field_key] || ''}
                  onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
                  onBlur={() => handleFieldBlur(field.field_key)}
                  placeholder={field.field_description || `Digite o ${field.field_label.toLowerCase()}`}
                  className={`transition-colors ${
                    pendingChanges.has(field.field_key) ? 'border-primary' : ''
                  }`}
                />
              )}
              
              {field.field_description && (
                <p className="text-xs text-muted-foreground">
                  {field.field_description}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};