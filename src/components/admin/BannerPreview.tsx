import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Monitor, Smartphone, ExternalLink } from 'lucide-react';
import { useState } from 'react';

interface PromotionalBanner {
  id?: string;
  title: string;
  background_color: string;
  text_color: string;
  is_active: boolean;
  sort_order: number;
}

interface BannerPreviewProps {
  banners: PromotionalBanner[];
}

export const BannerPreview = ({ banners }: BannerPreviewProps) => {
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  const openInSite = () => {
    window.open('/', '_blank');
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Preview dos Banners</CardTitle>
            <p className="text-sm text-muted-foreground">
              Visualização em tempo real
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex border rounded-lg bg-background p-1">
              <Button
                variant={viewMode === 'desktop' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('desktop')}
                className="h-7 px-2 text-xs"
              >
                <Monitor className="w-3 h-3" />
                <span className="ml-1">Desktop</span>
              </Button>
              <Button
                variant={viewMode === 'mobile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('mobile')}
                className="h-7 px-2 text-xs"
              >
                <Smartphone className="w-3 h-3" />
                <span className="ml-1">Mobile</span>
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={openInSite}
              className="h-8 w-8 p-0"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div 
          className={`
            preview-container overflow-hidden rounded-lg border bg-background transition-all duration-300
            ${viewMode === 'desktop' ? 'w-full' : 'w-[375px] mx-auto'}
          `}
        >
          {banners.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p>Nenhum banner ativo para visualizar</p>
              <p className="text-sm mt-1">Crie e ative um banner para ver o preview</p>
            </div>
          ) : (
            <div className="space-y-0">
              {banners.map((banner, index) => (
                <div
                  key={index}
                  className="p-3 text-center font-medium text-sm transition-colors"
                  style={{
                    backgroundColor: banner.background_color,
                    color: banner.text_color,
                  }}
                >
                  {banner.title || 'Banner sem texto'}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span>Preview atualizado automaticamente</span>
            <Badge variant="outline" className="text-xs ml-2">
              {banners.length} banner{banners.length !== 1 ? 's' : ''} ativo{banners.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={openInSite}
            className="text-xs gap-2"
          >
            <ExternalLink className="w-3 h-3" />
            Ver no Site
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};