import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Palette, Type, Save, Eye, Megaphone, Image, Plus, Trash2 } from 'lucide-react';
import { MediaUpload } from './MediaUpload';

interface ShopifyConfig {
  primary_color: string;
  secondary_color: string;
  logo_url: string;
  store_name: string;
}

export const AppearanceCustomization = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [siteContent, setSiteContent] = useState<Record<string, string>>({});
  const [shopifyConfig, setShopifyConfig] = useState<ShopifyConfig>({
    primary_color: '#000000',
    secondary_color: '#666666',
    logo_url: '',
    store_name: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load site content
      const { data: contentData } = await supabase
        .from('site_content')
        .select('*')
        .order('section', { ascending: true });

      // Load Shopify config
      const { data: configData } = await supabase
        .from('shopify_config')
        .select('primary_color, secondary_color, logo_url, store_name')
        .single();

      if (contentData) {
        const contentMap = contentData.reduce((acc, item) => {
          acc[item.key] = item.value;
          return acc;
        }, {} as Record<string, string>);
        setSiteContent(contentMap);
      }

      if (configData) {
        setShopifyConfig(configData);
      }
    } catch (error) {
      console.error('Error loading appearance data:', error);
      toast({
        title: 'Erro ao carregar dados',
        description: 'Não foi possível carregar as configurações visuais.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSiteContent = (key: string, value: string) => {
    setSiteContent(prev => ({ ...prev, [key]: value }));
  };

  const saveAppearance = async () => {
    setLoading(true);
    try {
      // Save site content with proper upsert handling
      const contentUpdates = Object.entries(siteContent).map(([key, value]) => ({
        key,
        value,
        section: 'general', // Add default section
        description: '', // Add default description
        updated_at: new Date().toISOString()
      }));

      if (contentUpdates.length > 0) {
        const { error: contentError } = await supabase
          .from('site_content')
          .upsert(contentUpdates, {
            onConflict: 'key',
            ignoreDuplicates: false
          });

        if (contentError) {
          console.error('Content save error:', contentError);
          throw contentError;
        }
      }

      // Save Shopify config - get existing config first
      const { data: existingConfig } = await supabase
        .from('shopify_config')
        .select('*')
        .single();

      if (existingConfig) {
        const { error: configError } = await supabase
          .from('shopify_config')
          .update({
            primary_color: shopifyConfig.primary_color,
            secondary_color: shopifyConfig.secondary_color,
            logo_url: shopifyConfig.logo_url,
            store_name: shopifyConfig.store_name,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingConfig.id);

        if (configError) {
          console.error('Config save error:', configError);
          throw configError;
        }
      }

      toast({
        title: 'Configurações salvas!',
        description: 'As configurações visuais foram atualizadas com sucesso.',
      });

      // Trigger a page reload to apply changes
      setTimeout(() => {
        window.location.reload();
      }, 1000);

    } catch (error) {
      console.error('Error saving appearance:', error);
      toast({
        title: 'Erro ao salvar',
        description: 'Não foi possível salvar as configurações visuais.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const previewSite = () => {
    window.open('/', '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Configurações Visuais</h2>
          <p className="text-muted-foreground">
            Configure cores, logo e textos básicos do seu site
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={previewSite}>
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button onClick={saveAppearance} disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Salvando...' : 'Salvar Tudo'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Text Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Type className="h-5 w-5" />
              Conteúdo de Texto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="hero_title">Título Principal (Hero)</Label>
              <Input
                id="hero_title"
                value={siteContent.hero_title || ''}
                onChange={(e) => updateSiteContent('hero_title', e.target.value)}
                placeholder="Sua Loja de Bicicletas Premium"
              />
            </div>

            <div>
              <Label htmlFor="hero_subtitle">Subtítulo (Hero)</Label>
              <Textarea
                id="hero_subtitle"
                value={siteContent.hero_subtitle || ''}
                onChange={(e) => updateSiteContent('hero_subtitle', e.target.value)}
                placeholder="Descubra as melhores bicicletas e acessórios para sua jornada"
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="site_name">Nome da Loja</Label>
              <Input
                id="site_name"
                value={siteContent.site_name || shopifyConfig.store_name || ''}
                onChange={(e) => updateSiteContent('site_name', e.target.value)}
                placeholder="Bike Store"
              />
            </div>

            <Separator />

            <div>
              <Label htmlFor="offers_title">Título de Ofertas</Label>
              <Input
                id="offers_title"
                value={siteContent.offers_title || ''}
                onChange={(e) => updateSiteContent('offers_title', e.target.value)}
                placeholder="Ofertas Especiais"
              />
            </div>

            <div>
              <Label htmlFor="newsletter_title">Título Newsletter</Label>
              <Input
                id="newsletter_title"
                value={siteContent.newsletter_title || ''}
                onChange={(e) => updateSiteContent('newsletter_title', e.target.value)}
                placeholder="Fique por dentro das novidades"
              />
            </div>

            <div>
              <Label htmlFor="footer_text">Texto do Rodapé</Label>
              <Input
                id="footer_text"
                value={siteContent.footer_text || ''}
                onChange={(e) => updateSiteContent('footer_text', e.target.value)}
                placeholder="© 2024 Bike Store. Todos os direitos reservados."
              />
            </div>
          </CardContent>
        </Card>

        {/* Colors and Branding */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Cores e Marca
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="logo_url">URL do Logo</Label>
              <Input
                id="logo_url"
                value={shopifyConfig.logo_url}
                onChange={(e) => setShopifyConfig(prev => ({ ...prev, logo_url: e.target.value }))}
                placeholder="https://exemplo.com/logo.png"
              />
              {shopifyConfig.logo_url && (
                <div className="mt-2">
                  <img 
                    src={shopifyConfig.logo_url} 
                    alt="Logo preview" 
                    className="h-16 object-contain border rounded"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="primary_color">Cor Primária</Label>
                <div className="flex gap-2">
                  <Input
                    id="primary_color"
                    type="color"
                    value={shopifyConfig.primary_color}
                    onChange={(e) => setShopifyConfig(prev => ({ ...prev, primary_color: e.target.value }))}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={shopifyConfig.primary_color}
                    onChange={(e) => setShopifyConfig(prev => ({ ...prev, primary_color: e.target.value }))}
                    placeholder="#000000"
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="secondary_color">Cor Secundária</Label>
                <div className="flex gap-2">
                  <Input
                    id="secondary_color"
                    type="color"
                    value={shopifyConfig.secondary_color}
                    onChange={(e) => setShopifyConfig(prev => ({ ...prev, secondary_color: e.target.value }))}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={shopifyConfig.secondary_color}
                    onChange={(e) => setShopifyConfig(prev => ({ ...prev, secondary_color: e.target.value }))}
                    placeholder="#666666"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            {/* Color Preview */}
            <div className="mt-4">
              <Label>Preview das Cores</Label>
              <div className="flex gap-2 mt-2">
                <div className="flex-1 p-4 rounded border text-center text-white text-sm font-medium" 
                     style={{ backgroundColor: shopifyConfig.primary_color }}>
                  Cor Primária
                </div>
                <div className="flex-1 p-4 rounded border text-center text-white text-sm font-medium" 
                     style={{ backgroundColor: shopifyConfig.secondary_color }}>
                  Cor Secundária
                </div>
              </div>
            </div>

            <div className="text-xs text-muted-foreground mt-4 p-3 bg-muted rounded">
              <strong>Dica:</strong> As cores serão aplicadas automaticamente aos botões, links e elementos de destaque do seu site. 
              Recomendamos usar cores com bom contraste para melhorar a acessibilidade.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};