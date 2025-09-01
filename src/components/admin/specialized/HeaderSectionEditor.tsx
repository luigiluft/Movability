import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ImageUpload } from '@/components/ImageUpload';
import { Layout, Save, Search, Tag } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SaveStatusIndicator } from '@/components/SaveStatusIndicator';
import { useSyncedCMSContent } from '@/hooks/useSyncedCMSContent';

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
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error' | 'idle'>('idle');
  
  // Use synced CMS content for consistency with homepage and preview
  const { headerData, refreshContent } = useSyncedCMSContent();
  
  const [data, setData] = useState<HeaderData>({
    logo_url: '',
    brand_name: 'Barcellos',
    search_placeholder: 'Buscar produtos...'
  });

  // Sync with global header data
  useEffect(() => {
    setData(prev => ({
      ...prev,
      brand_name: headerData.searchPlaceholder || 'Barcellos',
      search_placeholder: headerData.searchPlaceholder || 'Buscar produtos...'
    }));
  }, [headerData]);

  const handleSave = async () => {
    setSaveStatus('saving');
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

      setSaveStatus('saved');
      refreshContent(); // Trigger sync across all components
      
      toast({
        title: "Header atualizado",
        description: "As alterações foram aplicadas automaticamente em todo o site.",
      });
      
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Error saving header:', error);
      setSaveStatus('error');
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleFieldChange = (field: keyof HeaderData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
    setSaveStatus('idle'); // Reset status when user makes changes
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Layout className="w-5 h-5" />
            Header - Logo e Marca
          </CardTitle>
          <CardDescription>
            Configure o logo, nome da marca e outras informações do cabeçalho
          </CardDescription>
        </div>
        <SaveStatusIndicator status={saveStatus} />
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
              🔄 Sincronização em tempo real ativa
            </p>
            <p className="text-xs text-muted-foreground">
              Alterações aparecem automaticamente na homepage, preview e editor
            </p>
          </div>
        </div>

        <Button onClick={handleSave} disabled={saveStatus === 'saving'} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {saveStatus === 'saving' ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </CardContent>
    </Card>
  );
};