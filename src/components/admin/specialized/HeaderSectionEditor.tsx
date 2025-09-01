import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ImageUpload } from '@/components/ImageUpload';
import { SaveStatusIndicator } from '@/components/SaveStatusIndicator';
import { supabase } from '@/integrations/supabase/client';
import { useSyncedCMSContent } from '@/hooks/useSyncedCMSContent';
import { toast } from '@/hooks/use-toast';
import { Layout, Save, Search, Tag, Settings, Globe, Shield } from 'lucide-react';

interface HeaderData {
  logo_url: string;
  brand_name: string;
  search_placeholder: string;
  show_admin_link: boolean;
  show_language: boolean;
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
  const [data, setData] = useState<HeaderData>({
    logo_url: '',
    brand_name: '',
    search_placeholder: '',
    show_admin_link: false,
    show_language: false
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [searchStatus, setSearchStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  
  // Usar hook centralizado para dados do header
  const { headerData, refreshContent } = useSyncedCMSContent();

  // Sincronizar com dados globais do header
  useEffect(() => {
    if (headerData) {
      setData(prev => ({
        ...prev,
        search_placeholder: headerData.searchPlaceholder || 'Buscar produtos...',
        show_admin_link: headerData.showAdminLink || false,
        show_language: headerData.showLanguage || false
      }));
    }
  }, [headerData]);

  // Carregar dados específicos do header (logo e brand_name)
  useEffect(() => {
    const loadHeaderData = async () => {
      try {
        const { data: headerContent } = await supabase
          .from('site_content')
          .select('key, value')
          .in('key', ['logo_url', 'brand_name'])
          .eq('is_active', true);

        if (headerContent) {
          const logoUrl = headerContent.find(h => h.key === 'logo_url')?.value || '';
          const brandName = headerContent.find(h => h.key === 'brand_name')?.value || '';
          
          setData(prev => ({
            ...prev,
            logo_url: logoUrl,
            brand_name: brandName
          }));
        }
      } catch (error) {
        console.error('Error loading header data:', error);
      }
    };

    loadHeaderData();
  }, []);

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      // Salvar brand_name e logo_url
      const updates = [
        {
          key: 'brand_name',
          value: data.brand_name,
          section: 'header',
          is_active: true
        },
        {
          key: 'logo_url', 
          value: data.logo_url,
          section: 'header',
          is_active: true
        }
      ];

      for (const update of updates) {
        await supabase
          .from('site_content')
          .upsert(update, { onConflict: 'key' });
      }

      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
      refreshContent();
      
      toast({
        title: "Header atualizado",
        description: "As alterações foram aplicadas automaticamente em todo o site.",
      });
    } catch (error) {
      console.error('Error saving header:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações.",
        variant: "destructive",
      });
    }
  };

  const handleFieldChange = (field: keyof HeaderData, value: string | boolean) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleSearchPlaceholderChange = async (value: string) => {
    handleFieldChange('search_placeholder', value);
    
    setSearchStatus('saving');
    try {
      await supabase
        .from('site_content')
        .upsert({
          key: 'search_placeholder',
          value: value,
          section: 'header',
          is_active: true
        }, { onConflict: 'key' });

      setSearchStatus('saved');
      setTimeout(() => setSearchStatus('idle'), 2000);
      refreshContent();
    } catch (error) {
      console.error('Error saving search placeholder:', error);
      setSearchStatus('error');
      setTimeout(() => setSearchStatus('idle'), 3000);
    }
  };

  const handleToggleChange = async (field: 'show_admin_link' | 'show_language', value: boolean) => {
    handleFieldChange(field, value);
    
    setSaveStatus('saving');
    try {
      await supabase
        .from('site_content')
        .upsert({
          key: field,
          value: value.toString(),
          section: 'header',
          is_active: true
        }, { onConflict: 'key' });

      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
      refreshContent();
    } catch (error) {
      console.error(`Error saving ${field}:`, error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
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
            Configure o logo, nome da marca e configurações do cabeçalho
          </CardDescription>
        </div>
        <SaveStatusIndicator status={saveStatus} />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="brand_name" className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Nome da Marca
              </Label>
              <Input
                id="brand_name"
                value={data.brand_name}
                onChange={(e) => handleFieldChange('brand_name', e.target.value)}
                placeholder="Nome da sua marca"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="search_placeholder" className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Placeholder da Busca
                </Label>
                <SaveStatusIndicator status={searchStatus} />
              </div>
              <Input
                id="search_placeholder"
                value={data.search_placeholder}
                onChange={(e) => handleSearchPlaceholderChange(e.target.value)}
                placeholder="Ex: Buscar produtos..."
              />
              <p className="text-sm text-muted-foreground mt-1">
                Salvo automaticamente conforme você digita
              </p>
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Layout className="w-4 h-4" />
                Logo da Marca
              </Label>
              <ImageUpload
                value={data.logo_url}
                onChange={(url) => handleFieldChange('logo_url', url)}
              />
              <p className="text-xs text-muted-foreground mt-2">
                Recomendado: PNG transparente, 200x60px ou similar
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                <h4 className="text-sm font-medium">Configurações do Header</h4>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="show_admin_link" className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Mostrar Link Admin
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Exibir ícone de administração no header
                  </p>
                </div>
                <Switch
                  id="show_admin_link"
                  checked={data.show_admin_link}
                  onCheckedChange={(checked) => handleToggleChange('show_admin_link', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="show_language" className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Mostrar Seletor de Idioma
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Exibir seletor de idioma/país no header
                  </p>
                </div>
                <Switch
                  id="show_language"
                  checked={data.show_language}
                  onCheckedChange={(checked) => handleToggleChange('show_language', checked)}
                />
              </div>
            </div>
          </div>

          {/* Info Card */}
          <div className="border rounded-lg p-4 bg-muted/20">
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                <p className="text-sm font-medium">Sincronização em tempo real ativa</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Alterações aparecem automaticamente na homepage, preview e editor
              </p>
            </div>
          </div>

          <Button onClick={handleSave} disabled={saveStatus === 'saving'} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            {saveStatus === 'saving' ? 'Salvando...' : 'Salvar Logo e Marca'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};