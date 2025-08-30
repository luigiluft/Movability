import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { Bike, Award, CreditCard, Save, ShieldCheck } from 'lucide-react';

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

interface SeminovasSectionEditorProps {
  section: SiteSection;
  onFieldUpdate: (sectionKey: string, fieldKey: string, value: string) => void;
}

export const SeminovasSectionEditor = ({ section, onFieldUpdate }: SeminovasSectionEditorProps) => {
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() => {
    const initialValues: Record<string, string> = {};
    section.content_fields?.forEach(field => {
      initialValues[field.field_key] = field.field_value || '';
    });
    
    // Set default values for benefits if not present
    if (!initialValues['benefit_1_title']) initialValues['benefit_1_title'] = 'Revisão Completa';
    if (!initialValues['benefit_1_description']) initialValues['benefit_1_description'] = 'Todas as bikes passam por inspeção técnica de 67 pontos';
    if (!initialValues['benefit_2_title']) initialValues['benefit_2_title'] = 'Garantia de 6 Meses';
    if (!initialValues['benefit_2_description']) initialValues['benefit_2_description'] = 'Confiança total com garantia estendida';
    if (!initialValues['benefit_3_title']) initialValues['benefit_3_title'] = 'Parcelamento';
    if (!initialValues['benefit_3_description']) initialValues['benefit_3_description'] = 'Até 12x sem juros no cartão';
    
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
              As alterações serão aplicadas no preview.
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
            <Bike className="w-5 h-5" />
            Configurações da Seção Seminovas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="title">Título da Seção</Label>
            <Input
              id="title"
              value={fieldValues['title'] || 'Coleção Seminova'}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              onBlur={() => handleFieldBlur('title')}
              placeholder="Coleção Seminova"
              className={`transition-colors ${pendingChanges.has('title') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="collection_id">Coleção a Exibir</Label>
            <Select
              value={fieldValues['collection_id'] || ''}
              onValueChange={(value) => {
                handleFieldChange('collection_id', value);
                handleFieldSave('collection_id');
              }}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder={loading ? "Carregando..." : "Selecione a coleção seminova"} />
              </SelectTrigger>
              <SelectContent>
                {collections.map((collection) => (
                  <SelectItem key={collection.id} value={collection.id}>
                    {collection.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Selecione qual coleção deve ser exibida na seção Seminovas
            </p>
          </div>

          <div className="space-y-3">
            <Label htmlFor="button_text">Texto do Botão "Ver Todas"</Label>
            <Input
              id="button_text"
              value={fieldValues['button_text'] || 'Ver Todas'}
              onChange={(e) => handleFieldChange('button_text', e.target.value)}
              onBlur={() => handleFieldBlur('button_text')}
              placeholder="Ver Todas"
              className={`transition-colors ${pendingChanges.has('button_text') ? 'border-primary' : ''}`}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="button_link">Link do Botão</Label>
            <Input
              id="button_link"
              value={fieldValues['button_link'] || '/seminovas'}
              onChange={(e) => handleFieldChange('button_link', e.target.value)}
              onBlur={() => handleFieldBlur('button_link')}
              placeholder="/seminovas"
              className={`transition-colors ${pendingChanges.has('button_link') ? 'border-primary' : ''}`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Benefits Configuration */}
      <Card>
        <CardHeader className="pb-6">
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="w-5 h-5" />
            Benefícios das Bikes Seminovas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Benefit 1 */}
          <div className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h4 className="font-medium">Benefício 1</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="benefit_1_title">Título</Label>
                <Input
                  id="benefit_1_title"
                  value={fieldValues['benefit_1_title'] || ''}
                  onChange={(e) => handleFieldChange('benefit_1_title', e.target.value)}
                  onBlur={() => handleFieldBlur('benefit_1_title')}
                  placeholder="Revisão Completa"
                  className={`transition-colors ${pendingChanges.has('benefit_1_title') ? 'border-primary' : ''}`}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="benefit_1_description">Descrição</Label>
                <Input
                  id="benefit_1_description"
                  value={fieldValues['benefit_1_description'] || ''}
                  onChange={(e) => handleFieldChange('benefit_1_description', e.target.value)}
                  onBlur={() => handleFieldBlur('benefit_1_description')}
                  placeholder="Todas as bikes passam por inspeção técnica de 67 pontos"
                  className={`transition-colors ${pendingChanges.has('benefit_1_description') ? 'border-primary' : ''}`}
                />
              </div>
            </div>
          </div>

          {/* Benefit 2 */}
          <div className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h4 className="font-medium">Benefício 2</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="benefit_2_title">Título</Label>
                <Input
                  id="benefit_2_title"
                  value={fieldValues['benefit_2_title'] || ''}
                  onChange={(e) => handleFieldChange('benefit_2_title', e.target.value)}
                  onBlur={() => handleFieldBlur('benefit_2_title')}
                  placeholder="Garantia de 6 Meses"
                  className={`transition-colors ${pendingChanges.has('benefit_2_title') ? 'border-primary' : ''}`}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="benefit_2_description">Descrição</Label>
                <Input
                  id="benefit_2_description"
                  value={fieldValues['benefit_2_description'] || ''}
                  onChange={(e) => handleFieldChange('benefit_2_description', e.target.value)}
                  onBlur={() => handleFieldBlur('benefit_2_description')}
                  placeholder="Confiança total com garantia estendida"
                  className={`transition-colors ${pendingChanges.has('benefit_2_description') ? 'border-primary' : ''}`}
                />
              </div>
            </div>
          </div>

          {/* Benefit 3 */}
          <div className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-5 h-5 text-primary" />
              <h4 className="font-medium">Benefício 3</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="benefit_3_title">Título</Label>
                <Input
                  id="benefit_3_title"
                  value={fieldValues['benefit_3_title'] || ''}
                  onChange={(e) => handleFieldChange('benefit_3_title', e.target.value)}
                  onBlur={() => handleFieldBlur('benefit_3_title')}
                  placeholder="Parcelamento"
                  className={`transition-colors ${pendingChanges.has('benefit_3_title') ? 'border-primary' : ''}`}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="benefit_3_description">Descrição</Label>
                <Input
                  id="benefit_3_description"
                  value={fieldValues['benefit_3_description'] || ''}
                  onChange={(e) => handleFieldChange('benefit_3_description', e.target.value)}
                  onBlur={() => handleFieldBlur('benefit_3_description')}
                  placeholder="Até 12x sem juros no cartão"
                  className={`transition-colors ${pendingChanges.has('benefit_3_description') ? 'border-primary' : ''}`}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};