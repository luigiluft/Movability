import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { ShoppingBag, Tag, Save } from 'lucide-react';

interface Collection {
  id: string;
  name: string;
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

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
  content_fields?: ContentField[];
}

interface SimplifiedProductsSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const SimplifiedProductsSectionEditor = ({ section, onFieldUpdate }: SimplifiedProductsSectionEditorProps) => {
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() => {
    const initialValues: Record<string, string> = {};
    section.content_fields?.forEach(field => {
      initialValues[field.field_key] = field.field_value || '';
    });
    return initialValues;
  });

  const [pendingChanges, setPendingChanges] = useState<Set<string>>(new Set());
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    setLoading(true);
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
    <div className="space-y-6">
      {/* Save All Button */}
      {hasAnyChanges && (
        <div className="flex items-center justify-between p-6 bg-primary/5 border border-primary/20 rounded-lg">
          <div>
            <p className="font-medium text-primary">
              Você tem {pendingChanges.size} alteração(ões) não salva(s)
            </p>
            <p className="text-sm text-muted-foreground">
              As alterações serão aplicadas automaticamente no preview.
            </p>
          </div>
          <Button onClick={saveAllChanges} className="ml-4">
            <Save className="w-4 h-4 mr-2" />
            Salvar Todas
          </Button>
        </div>
      )}

      {/* Section Configuration */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Configurações da Seção
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="title">Título da Seção</Label>
            <Input
              id="title"
              value={fieldValues['title'] || ''}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              onBlur={() => handleFieldBlur('title')}
              placeholder="Ex: Mais Solicitados"
              className={`transition-colors ${pendingChanges.has('title') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="button_text">Texto do Botão</Label>
            <Input
              id="button_text"
              value={fieldValues['button_text'] || ''}
              onChange={(e) => handleFieldChange('button_text', e.target.value)}
              onBlur={() => handleFieldBlur('button_text')}
              placeholder="Ex: Ver Todas as Bikes"
              className={`transition-colors ${pendingChanges.has('button_text') ? 'border-primary' : ''}`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Collection Selection (optional) */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Seleção de Produtos (Opcional)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="collection_id">Filtrar por Coleção</Label>
            <Select
              value={fieldValues['collection_id'] || 'all'}
              onValueChange={(value) => {
                handleFieldChange('collection_id', value === 'all' ? '' : value);
                handleFieldSave('collection_id');
              }}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder={loading ? "Carregando..." : "Selecione uma coleção"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Produtos</SelectItem>
                {collections.map((collection) => (
                  <SelectItem key={collection.id} value={collection.id}>
                    {collection.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Deixe em "Todos os Produtos" para exibir todos os produtos disponíveis
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};