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

interface SiteContent {
  key: string;
  value: string;
  section: string;
  description: string;
}

interface ShopifyConfig {
  primary_color: string;
  secondary_color: string;
  logo_url: string;
  store_name: string;
}

interface PromotionalBanner {
  id?: string;
  title: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
  sort_order: number;
}

interface HeroSlide {
  id?: string;
  image_url: string;
  title: string;
  subtitle: string;
  button_text: string;
  button_link: string;
  collection_id?: string;
  is_active: boolean;
  sort_order: number;
}

interface Collection {
  id: string;
  name: string;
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
  const [banners, setBanners] = useState<PromotionalBanner[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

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

      // Load promotional banners
      const { data: bannerData } = await supabase
        .from('promotional_banners')
        .select('*')
        .order('sort_order', { ascending: true });

      // Load hero slides
      const { data: slideData } = await supabase
        .from('hero_slides')
        .select('*')
        .order('sort_order', { ascending: true });

      // Load collections
      const { data: collectionsData } = await supabase
        .from('collections')
        .select('id, name')
        .order('name', { ascending: true });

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

      if (bannerData) {
        setBanners(bannerData);
      }

      if (slideData) {
        setHeroSlides(slideData);
      }

      if (collectionsData) {
        setCollections(collectionsData);
      }
    } catch (error) {
      console.error('Error loading appearance data:', error);
      toast({
        title: 'Erro ao carregar dados',
        description: 'Não foi possível carregar as configurações de aparência.',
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

      // Save promotional banners
      for (const banner of banners) {
        if (banner.id) {
          await supabase
            .from('promotional_banners')
            .update(banner)
            .eq('id', banner.id);
        } else {
          await supabase
            .from('promotional_banners')
            .insert(banner);
        }
      }

      // Save hero slides
      for (const slide of heroSlides) {
        if (slide.id) {
          await supabase
            .from('hero_slides')
            .update(slide)
            .eq('id', slide.id);
        } else {
          await supabase
            .from('hero_slides')
            .insert(slide);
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
        title: 'Aparência salva!',
        description: 'As configurações de aparência foram atualizadas com sucesso.',
      });

      // Trigger a page reload to apply changes
      setTimeout(() => {
        window.location.reload();
      }, 1000);

    } catch (error) {
      console.error('Error saving appearance:', error);
      toast({
        title: 'Erro ao salvar',
        description: 'Não foi possível salvar as configurações de aparência.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const addBanner = () => {
    setBanners([...banners, {
      title: '',
      background_color: '#000000',
      text_color: '#ffffff',
      is_active: true,
      sort_order: banners.length
    }]);
  };

  const updateBanner = (index: number, field: keyof PromotionalBanner, value: any) => {
    setBanners(prev => prev.map((banner, i) => 
      i === index ? { ...banner, [field]: value } : banner
    ));
  };

  const removeBanner = async (index: number) => {
    const banner = banners[index];
    if (banner.id) {
      await supabase.from('promotional_banners').delete().eq('id', banner.id);
    }
    setBanners(prev => prev.filter((_, i) => i !== index));
  };

  const addHeroSlide = () => {
    setHeroSlides([...heroSlides, {
      image_url: '',
      title: '',
      subtitle: '',
      button_text: '',
      button_link: '',
      collection_id: null,
      is_active: true,
      sort_order: heroSlides.length
    }]);
  };

  const updateHeroSlide = (index: number, field: keyof HeroSlide, value: any) => {
    setHeroSlides(prev => prev.map((slide, i) => 
      i === index ? { ...slide, [field]: value } : slide
    ));
  };

  const removeHeroSlide = async (index: number) => {
    const slide = heroSlides[index];
    if (slide.id) {
      await supabase.from('hero_slides').delete().eq('id', slide.id);
    }
    setHeroSlides(prev => prev.filter((_, i) => i !== index));
  };

  const previewSite = () => {
    window.open('/', '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Personalização da Aparência</h2>
          <p className="text-muted-foreground">
            Customize textos, cores e elementos visuais do seu site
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

      <div className="grid grid-cols-1 gap-6">
        {/* Promotional Banners */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              Banners Promocionais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {banners.map((banner, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <Label>Banner {index + 1}</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeBanner(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <div>
                  <Label>Texto do Banner</Label>
                  <Input
                    value={banner.title}
                    onChange={(e) => updateBanner(index, 'title', e.target.value)}
                    placeholder="Texto promocional..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Cor de Fundo</Label>
                    <Input
                      type="color"
                      value={banner.background_color}
                      onChange={(e) => updateBanner(index, 'background_color', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Cor do Texto</Label>
                    <Input
                      type="color"
                      value={banner.text_color}
                      onChange={(e) => updateBanner(index, 'text_color', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={banner.is_active}
                    onChange={(e) => updateBanner(index, 'is_active', e.target.checked)}
                  />
                  <Label>Ativo</Label>
                </div>
                
                {/* Preview */}
                <div 
                  className="p-3 text-center text-sm font-medium rounded"
                  style={{ 
                    backgroundColor: banner.background_color, 
                    color: banner.text_color 
                  }}
                >
                  {banner.title || 'Preview do banner'}
                </div>
              </div>
            ))}
            
            <Button onClick={addBanner} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Banner
            </Button>
          </CardContent>
        </Card>

        {/* Hero Slides */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Image className="h-5 w-5" />
              Slides da Seção Hero
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {heroSlides.map((slide, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <Label>Slide {index + 1}</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeHeroSlide(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <MediaUpload
                  value={slide.image_url}
                  onChange={(url) => updateHeroSlide(index, 'image_url', url)}
                  label="Mídia do Slide (Imagem/Vídeo/GIF)"
                  placeholder="URL da mídia ou faça upload"
                />
                
                <div>
                  <Label>Título</Label>
                  <Input
                    value={slide.title}
                    onChange={(e) => updateHeroSlide(index, 'title', e.target.value)}
                    placeholder="Título do slide"
                  />
                </div>
                
                <div>
                  <Label>Subtítulo</Label>
                  <Textarea
                    value={slide.subtitle}
                    onChange={(e) => updateHeroSlide(index, 'subtitle', e.target.value)}
                    placeholder="Descrição do slide"
                    rows={2}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Texto do Botão</Label>
                    <Input
                      value={slide.button_text}
                      onChange={(e) => updateHeroSlide(index, 'button_text', e.target.value)}
                      placeholder="Texto do botão"
                    />
                  </div>
                  <div>
                    <Label>Link do Botão</Label>
                    <Input
                      value={slide.button_link}
                      onChange={(e) => updateHeroSlide(index, 'button_link', e.target.value)}
                      placeholder="/categoria/... (opcional)"
                    />
                  </div>
                </div>
                
                <div>
                  <Label>Coleção do Botão "Ver Coleção"</Label>
                  <Select
                    value={slide.collection_id || 'none'}
                    onValueChange={(value) => updateHeroSlide(index, 'collection_id', value === 'none' ? null : value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma coleção (opcional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhuma coleção</SelectItem>
                      {collections.map((collection) => (
                        <SelectItem key={collection.id} value={collection.id}>
                          {collection.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={slide.is_active}
                    onChange={(e) => updateHeroSlide(index, 'is_active', e.target.checked)}
                  />
                  <Label>Ativo</Label>
                </div>
              </div>
            ))}
            
            <Button onClick={addHeroSlide} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Slide
            </Button>
          </CardContent>
        </Card>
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