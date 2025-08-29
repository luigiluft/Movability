import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Monitor, Smartphone, ExternalLink, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface SectionPreviewProps {
  title: string;
  collectionId: string | null;
  sectionName: string;
  visualSettings: {
    visual_theme: string;
    layout_style: string;
    accent_color: string;
    spacing: string;
    show_prices: boolean;
    show_discount: boolean;
  };
  isVisible: boolean;
}

export const SectionPreview = ({
  title,
  collectionId,
  sectionName,
  visualSettings,
  isVisible
}: SectionPreviewProps) => {
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [refreshKey, setRefreshKey] = useState(0);
  const [contentData, setContentData] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSectionContent();
  }, [sectionName, refreshKey]);

  const loadSectionContent = async () => {
    try {
      const { data } = await supabase
        .from('site_content_new')
        .select('*')
        .eq('section_key', sectionName);

      const contentMap = (data || []).reduce((acc, item) => {
        acc[item.field_key] = item.field_value || '';
        return acc;
      }, {} as Record<string, string>);

      setContentData(contentMap);
    } catch (error) {
      console.error('Error loading section content:', error);
    }
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    loadSectionContent();
  };

  const openInHomepage = () => {
    window.open('/', '_blank');
  };

  const renderSectionPreview = () => {
    switch (sectionName) {
      case 'header':
        return (
          <div className="bg-background border-b shadow-sm">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="font-bold text-xl text-primary">
                    {contentData.site_name || 'Logo do Site'}
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-sm">
                    <span>Bikes</span>
                    <span>Acessórios</span>
                    <span>Seminovas</span>
                    <span>Contato</span>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {contentData.tagline || 'Tagline do site'}
                </div>
              </div>
            </div>
          </div>
        );

      case 'most_requested':
        return (
          <div className="py-16 bg-background">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold">
                    {contentData.title || 'Mais Solicitados'}
                  </h2>
                  {contentData.subtitle && (
                    <p className="text-muted-foreground mt-2">{contentData.subtitle}</p>
                  )}
                </div>
                <button className="text-primary font-semibold hover:text-primary/80">
                  {contentData.button_text || 'Ver Mais →'}
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="bg-card rounded-lg border p-4 shadow-sm">
                    <div className="aspect-square bg-muted rounded-lg mb-4 flex items-center justify-center">
                      <span className="text-muted-foreground">Produto {item}</span>
                    </div>
                    <h3 className="font-semibold mb-2">Bicicleta Exemplo {item}</h3>
                    <p className="text-primary font-bold">R$ 1.299,00</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'top_brands':
        return (
          <div 
            className="py-16"
            style={{ backgroundColor: contentData.background_color || '#f8f9fa' }}
          >
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold mb-2">
                {contentData.title || 'Top Marcas'}
              </h2>
              {contentData.subtitle && (
                <p className="text-muted-foreground mb-8">{contentData.subtitle}</p>
              )}
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {['BMC', 'Bianchi', 'Wilier', 'Pinarello', 'Scott', 'Giant'].map((brand, index) => (
                  <div key={index} className="bg-background rounded-lg p-4 flex items-center justify-center border hover:shadow-md transition-shadow">
                    <span className="font-semibold text-foreground">{brand}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'testimonial':
        return (
          <div className="py-16 bg-background">
            <div className="container mx-auto px-4 text-center">
              <div className="max-w-4xl mx-auto">
                <p className="text-sm uppercase tracking-wide text-muted-foreground mb-6">
                  {contentData.section_label || 'NA IMPRENSA'}
                </p>
                <blockquote className="text-2xl md:text-3xl font-medium leading-relaxed mb-8">
                  "{contentData.quote || 'Insira uma citação aqui...'}"
                </blockquote>
                <cite className="text-muted-foreground">
                  {contentData.author || '— Autor'}
                </cite>
              </div>
            </div>
          </div>
        );

      case 'newsletter':
        return (
          <div className="bg-gradient-to-br from-muted/50 via-muted/30 to-background border-t py-16">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-6 py-3 mb-6">
                <span className="font-medium text-primary">
                  {contentData.badge_text || 'Newsletter'}
                </span>
              </div>
              
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
                {contentData.title || 'Título da Newsletter'}
              </h2>
              
              <div className="max-w-2xl mx-auto space-y-3 mb-6">
                <p className="text-lg text-muted-foreground">
                  {contentData.subtitle || 'Subtítulo da newsletter...'}
                </p>
                <p className="font-semibold text-primary">
                  {contentData.highlight_text || 'Texto de destaque!'}
                </p>
              </div>
              
              <div className="max-w-md mx-auto">
                <div className="flex gap-3 mb-4">
                  <input 
                    placeholder="Digite seu email"
                    className="flex-1 h-12 px-4 bg-background border border-border rounded-lg"
                    disabled
                  />
                  <button className="h-12 px-6 bg-primary text-primary-foreground rounded-lg">
                    {contentData.button_text || 'Inscrever-se'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'footer':
        return (
          <div className="bg-muted/20 border-t p-8">
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div>
                  <h3 className="font-bold mb-4">Empresa</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {contentData.company_description || 'Descrição da empresa...'}
                  </p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>{contentData.phone || '(11) 3456-7890'}</p>
                    <p>{contentData.address || 'São Paulo, SP'}</p>
                    <p>{contentData.hours || 'Seg-Sex: 8h às 18h'}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-bold mb-4">
                    {contentData.newsletter_title || 'Newsletter'}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {contentData.newsletter_description || 'Receba nossas novidades...'}
                  </p>
                </div>
                
                <div>
                  <h3 className="font-bold mb-4">Links</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Sobre nós</p>
                    <p>Contato</p>
                    <p>Suporte</p>
                  </div>
                </div>
              </div>
              
              <div className="border-t pt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  {contentData.copyright_text || '© 2024 BikeStore. Todos os direitos reservados.'}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-64 bg-muted/20 rounded-lg">
            <div className="text-center">
              <div className="text-4xl mb-4">🎨</div>
              <p className="text-muted-foreground font-medium">
                Preview da seção: {title}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Conteúdo será exibido aqui quando configurado
              </p>
            </div>
          </div>
        );
    }
  };

  if (!isVisible) return null;

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-br from-background to-muted/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              {viewMode === 'desktop' ? (
                <Monitor className="w-4 h-4 text-primary" />
              ) : viewMode === 'tablet' ? (
                <Monitor className="w-4 h-4 text-primary scale-75" />
              ) : (
                <Smartphone className="w-4 h-4 text-primary" />
              )}
            </div>
            <div>
              <CardTitle className="text-lg">Preview em Tempo Real</CardTitle>
              <p className="text-sm text-muted-foreground">
                {title || 'Nova Seção'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex border rounded-lg bg-background p-1 shadow-sm">
              <Button
                variant={viewMode === 'desktop' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('desktop')}
                className="h-7 px-3 text-xs"
              >
                <Monitor className="w-3 h-3 mr-1" />
                Desktop
              </Button>
              <Button
                variant={viewMode === 'tablet' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('tablet')}
                className="h-7 px-3 text-xs"
              >
                <Monitor className="w-3 h-3 mr-1 scale-75" />
                Tablet
              </Button>
              <Button
                variant={viewMode === 'mobile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('mobile')}
                className="h-7 px-3 text-xs"
              >
                <Smartphone className="w-3 h-3 mr-1" />
                Mobile
              </Button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="h-8 px-3"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Refresh
            </Button>

            <Button
              variant="outline" 
              size="sm"
              onClick={openInHomepage}
              className="h-8 px-3"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Ver Site
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div 
          className={`
            preview-container overflow-auto rounded-lg border bg-background transition-all duration-300 mx-auto shadow-inner
            ${viewMode === 'desktop' ? 'w-full max-w-none' : 
              viewMode === 'tablet' ? 'w-[768px] max-w-[768px] mx-auto' : 
              'w-[375px] max-w-[375px] mx-auto'}
          `}
          style={{
            minHeight: viewMode === 'desktop' ? '400px' : viewMode === 'tablet' ? '450px' : '500px'
          }}
        >
          <div className="preview-content">
            {renderSectionPreview()}
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border px-6">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span>Preview atualizado em tempo real</span>
            <Badge variant="outline" className="text-xs ml-2">
              {viewMode === 'desktop' ? '100%' : 
               viewMode === 'tablet' ? '768px' : 
               '375px'}
            </Badge>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={openInHomepage}
            className="text-xs"
          >
            <ExternalLink className="w-3 h-3 mr-1" />
            Abrir Homepage
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};