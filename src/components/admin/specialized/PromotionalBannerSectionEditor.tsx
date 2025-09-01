import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge, Save, Palette } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface BannerData {
  title: string;
  background_color: string;
  text_color: string;
}

interface PromotionalBannerSectionEditorProps {
  section: {
    id: string;
    section_key: string;
    section_title: string;
    content_fields?: Array<{
      field_key: string;
      field_type: string;
      field_label: string;
      value?: string;
    }>;
  };
  onFieldUpdate: (fieldKey: string, value: string) => void;
}

export const PromotionalBannerSectionEditor = ({ section, onFieldUpdate }: PromotionalBannerSectionEditorProps) => {
  const { toast } = useToast();
  const [data, setData] = useState<BannerData>({
    title: 'Frete Grátis nas compras acima de R$ 2.500',
    background_color: '#000000',
    text_color: '#ffffff'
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
        .eq('section_id', section.id);

      if (error) throw error;

      if (content) {
        const newData = { ...data };
        content.forEach(item => {
          if (item.field_key in newData) {
            (newData as any)[item.field_key] = item.value || '';
          }
        });
        setData(newData);
      }
    } catch (error) {
      console.error('Error loading banner content:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const updates = Object.entries(data).map(([key, value]) => ({
        section_id: section.id,
        field_key: key,
        key: `banner_${key}`,
        section: 'promotional_banner',
        value,
        is_active: true
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('site_content')
          .upsert(update, { onConflict: 'section_id,field_key' });
        
        if (error) throw error;
        onFieldUpdate(update.field_key, update.value);
      }

      toast({
        title: "Banner atualizado",
        description: "As alterações foram salvas com sucesso.",
      });
    } catch (error) {
      console.error('Error saving banner:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: keyof BannerData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Badge className="w-5 h-5" />
          Banner Promocional
        </CardTitle>
        <CardDescription>
          Configure o banner promocional que aparece no topo do site
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="title">Texto do Banner</Label>
          <Input
            id="title"
            value={data.title}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            placeholder="Frete Grátis nas compras acima de R$ 2.500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="background_color" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Cor de Fundo
            </Label>
            <div className="flex gap-2">
              <Input
                id="background_color"
                type="color"
                value={data.background_color}
                onChange={(e) => handleFieldChange('background_color', e.target.value)}
                className="w-16 h-10 p-1 cursor-pointer"
              />
              <Input
                value={data.background_color}
                onChange={(e) => handleFieldChange('background_color', e.target.value)}
                placeholder="#000000"
                className="flex-1"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="text_color" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Cor do Texto
            </Label>
            <div className="flex gap-2">
              <Input
                id="text_color"
                type="color"
                value={data.text_color}
                onChange={(e) => handleFieldChange('text_color', e.target.value)}
                className="w-16 h-10 p-1 cursor-pointer"
              />
              <Input
                value={data.text_color}
                onChange={(e) => handleFieldChange('text_color', e.target.value)}
                placeholder="#ffffff"
                className="flex-1"
              />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="border rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-2">Preview:</p>
          <div 
            className="p-3 text-center text-sm font-medium rounded"
            style={{ 
              backgroundColor: data.background_color, 
              color: data.text_color 
            }}
          >
            {data.title || 'Texto do banner aparecerá aqui'}
          </div>
        </div>

        {/* Info Card */}
        <div className="border rounded-lg p-4 bg-muted/20">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ✨ As alterações aparecerão automaticamente no preview e no site
            </p>
            <p className="text-xs text-muted-foreground">
              O banner promocional aparece no topo de todas as páginas
            </p>
          </div>
        </div>

        <Button onClick={handleSave} disabled={isLoading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};