import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Users, Save } from 'lucide-react';

interface AffiliatesData {
  title: string;
  description: string;
  button_text: string;
  button_link: string;
}

interface AffiliatesSectionEditorProps {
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

export const AffiliatesSectionEditor = ({ section, onFieldUpdate }: AffiliatesSectionEditorProps) => {
  const { toast } = useToast();
  const [data, setData] = useState<AffiliatesData>({
    title: '',
    description: '',
    button_text: '',
    button_link: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadContent();
  }, [section.id]);

  const loadContent = async () => {
    try {
      const { data: content, error } = await supabase
        .from('site_content')
        .select('field_key, value')
        .eq('section_id', section.id)
        .eq('is_active', true);

      if (error) throw error;

      const contentMap: Record<string, string> = {};
      content?.forEach(item => {
        contentMap[item.field_key] = item.value;
      });

      setData({
        title: contentMap.title || 'Programa de Afiliados',
        description: contentMap.description || 'Torne-se nosso parceiro e ganhe comissões vendendo nossas bicicletas premium.',
        button_text: contentMap.button_text || 'Saiba Mais',
        button_link: contentMap.button_link || '/afiliados'
      });
    } catch (error) {
      console.error('Error loading affiliates content:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Update each field in site_content
      for (const [fieldKey, value] of Object.entries(data)) {
        const { error } = await supabase
          .from('site_content')
          .upsert({
            section_id: section.id,
            key: fieldKey,
            field_key: fieldKey,
            value: value,
            is_active: true
          }, {
            onConflict: 'section_id,field_key'
          });

        if (error) throw error;

        // Trigger the callback for real-time preview updates
        onFieldUpdate(section.section_key, fieldKey, value);
      }

      toast({
        title: "Sucesso",
        description: "Seção de afiliados atualizada com sucesso",
      });
    } catch (error) {
      console.error('Error saving affiliates:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: keyof AffiliatesData, value: string) => {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle>Seção de Afiliados</CardTitle>
              <p className="text-sm text-muted-foreground">
                Configure a seção do programa de afiliados
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title */}
          <div>
            <Label htmlFor="title">Título da Seção</Label>
            <Input
              id="title"
              value={data.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              placeholder="Programa de Afiliados"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={data.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Descrição do programa de afiliados..."
              rows={4}
            />
          </div>

          {/* Button Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="button_text">Texto do Botão</Label>
              <Input
                id="button_text"
                value={data.button_text}
                onChange={(e) => handleFieldChange('button_text', e.target.value)}
                placeholder="Saiba Mais"
              />
            </div>

            <div>
              <Label htmlFor="button_link">Link do Botão</Label>
              <Input
                id="button_link"
                value={data.button_link}
                onChange={(e) => handleFieldChange('button_link', e.target.value)}
                placeholder="/afiliados"
              />
            </div>
          </div>

          {/* Save Button */}
          <Button onClick={handleSave} disabled={isLoading} className="w-full gap-2">
            <Save className="w-4 h-4" />
            {isLoading ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview da Seção</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg p-8 text-center">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold mb-4">{data.title}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {data.description}
              </p>
              <Button className="gap-2">
                <Users className="w-4 h-4" />
                {data.button_text}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};