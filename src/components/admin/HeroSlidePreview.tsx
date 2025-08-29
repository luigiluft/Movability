import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Monitor, Smartphone, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface HeroSlide {
  id?: string;
  image_url: string;
  title: string;
  subtitle: string;
  button_text: string;
  button_link: string;
  collection_id?: string;
  button_collection_text?: string;
  is_active: boolean;
  sort_order: number;
}

interface HeroSlidePreviewProps {
  slides: HeroSlide[];
}

export const HeroSlidePreview = ({ slides }: HeroSlidePreviewProps) => {
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [currentSlide, setCurrentSlide] = useState(0);

  const openInSite = () => {
    window.open('/', '_blank');
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const currentSlideData = slides[currentSlide];

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Preview dos Slides</CardTitle>
            <p className="text-sm text-muted-foreground">
              Visualização em tempo real da seção hero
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
            preview-container overflow-hidden rounded-lg border bg-background transition-all duration-300 relative
            ${viewMode === 'desktop' ? 'w-full' : 'w-[375px] mx-auto'}
          `}
          style={{ height: viewMode === 'desktop' ? '400px' : '300px' }}
        >
          {slides.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <p>Nenhum slide ativo para visualizar</p>
                <p className="text-sm mt-1">Crie e ative um slide para ver o preview</p>
              </div>
            </div>
          ) : (
            <div className="relative w-full h-full">
              {/* Slide Content */}
              <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: currentSlideData?.image_url 
                    ? `url(${currentSlideData.image_url})` 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                }}
              >
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/40"></div>
                
                {/* Content */}
                <div className="relative h-full flex items-center justify-center text-center text-white p-6">
                  <div className="max-w-2xl">
                    <h1 className={`font-bold mb-4 ${viewMode === 'desktop' ? 'text-4xl' : 'text-2xl'}`}>
                      {currentSlideData?.title || 'Título do Slide'}
                    </h1>
                    <p className={`mb-6 opacity-90 ${viewMode === 'desktop' ? 'text-lg' : 'text-base'}`}>
                      {currentSlideData?.subtitle || 'Subtítulo do slide'}
                    </p>
                    <Button 
                      className="bg-white text-black hover:bg-white/90"
                      size={viewMode === 'desktop' ? 'lg' : 'default'}
                    >
                      {currentSlideData?.button_collection_text || currentSlideData?.button_text || 'Ver Mais'}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              {slides.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={prevSlide}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white border-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={nextSlide}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white border-0"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>

                  {/* Slide Indicators */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                    {slides.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`w-2 h-2 rounded-full transition-all ${
                          index === currentSlide ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span>Preview atualizado automaticamente</span>
            <Badge variant="outline" className="text-xs ml-2">
              {slides.length > 0 && `${currentSlide + 1}/${slides.length}`} 
              {slides.length} slide{slides.length !== 1 ? 's' : ''} ativo{slides.length !== 1 ? 's' : ''}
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