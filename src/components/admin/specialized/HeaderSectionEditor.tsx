import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ImageUpload } from '@/components/ImageUpload';
import { Layout, Save, Search, Tag } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface HeaderData {
  logo_url: string;
  brand_name: string;
  search_placeholder: string;
}

interface HeaderSectionEditorProps {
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

export const HeaderSectionEditor = ({ section, onFieldUpdate }: HeaderSectionEditorProps) => {
  const { toast } = useToast();
  const [data, setData] = useState<HeaderData>({
    logo_url: '',
    brand_name: 'Barcellos',
    search_placeholder: 'Buscar produtos...'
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
      console.error('Error loading header content:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const updates = Object.entries(data).map(([key, value]) => ({
        section_id: section.id,
        field_key: key,
        key: `header_${key}`,
        section: 'header',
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
        title: "Header atualizado",
        description: "As alterações foram salvas com sucesso.",
      });
    } catch (error) {
      console.error('Error saving header:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: keyof HeaderData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layout className="w-5 h-5" />
          Header - Logo e Marca
        </CardTitle>
        <CardDescription>
          Configure o logo, nome da marca e outras informações do cabeçalho
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="brand_name" className="flex items-center gap-2">
            <Tag className="w-4 h-4" />
            Nome da Marca
          </Label>
          <Input
            id="brand_name"
            value={data.brand_name}
            onChange={(e) => handleFieldChange('brand_name', e.target.value)}
            placeholder="Barcellos"
          />
        </div>

        <div>
          <Label className="flex items-center gap-2 mb-2">
            <Layout className="w-4 h-4" />
            Logo da Marca
          </Label>
          <ImageUpload
            value={data.logo_url}
            onChange={(url) => handleFieldChange('logo_url', url)}
            label="Logo da Marca"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Recomendado: PNG transparente, 200x60px ou similar
          </p>
        </div>

        <div>
          <Label htmlFor="search_placeholder" className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Texto do Campo de Busca
          </Label>
          <Input
            id="search_placeholder"
            value={data.search_placeholder}
            onChange={(e) => handleFieldChange('search_placeholder', e.target.value)}
            placeholder="Buscar produtos..."
          />
        </div>

        {/* Info Card */}
        <div className="border rounded-lg p-4 bg-muted/20">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ✨ As alterações aparecerão automaticamente no preview e no site
            </p>
            <p className="text-xs text-muted-foreground">
              Configure a identidade visual do cabeçalho do seu site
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