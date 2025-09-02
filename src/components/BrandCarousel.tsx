import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface Brand {
  id: string;
  brand_name: string;
  vendor_name: string | null;
  logo_url: string | null;
  custom_logo_url: string | null;
  is_active: boolean;
  sort_order: number;
}

interface BrandCarouselProps {
  brands: Brand[];
}

const BrandCarousel = ({ brands }: BrandCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % brands.length);
  }, [brands.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + brands.length) % brands.length);
  }, [brands.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  useEffect(() => {
    if (!isAutoPlaying || isPaused || brands.length <= 1) return;

    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, isPaused, nextSlide, brands.length]);

  const getVisibleBrands = () => {
    const visibleCount = 5;
    const visible = [];
    
    for (let i = 0; i < visibleCount; i++) {
      const index = (currentIndex - 2 + i + brands.length) % brands.length;
      visible.push({
        brand: brands[index],
        position: i - 2, // -2, -1, 0, 1, 2 (center is 0)
        index
      });
    }
    
    return visible;
  };

  const getCardScale = (position: number) => {
    switch (position) {
      case 0: return 'scale-125'; // center - largest
      case -1:
      case 1: return 'scale-110'; // adjacent
      default: return 'scale-90'; // sides
    }
  };

  const getCardOpacity = (position: number) => {
    switch (position) {
      case 0: return 'opacity-100'; // center
      case -1:
      case 1: return 'opacity-90'; // adjacent
      default: return 'opacity-60'; // sides
    }
  };

  const getCardZIndex = (position: number) => {
    return Math.abs(position) === 0 ? 'z-30' : Math.abs(position) === 1 ? 'z-20' : 'z-10';
  };

  const handleBrandClick = (brandName: string, vendorName?: string) => {
    const searchTerm = vendorName || brandName;
    window.location.href = `/search?q=${encodeURIComponent(searchTerm)}`;
  };

  if (brands.length === 0) return null;

  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="relative w-full max-w-6xl mx-auto"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Carousel Container */}
        <div className="relative h-56 md:h-72 flex items-center justify-center overflow-visible py-4">
          <div className="flex items-center justify-center space-x-6 md:space-x-10">
            {getVisibleBrands().map(({ brand, position, index }) => (
              <Tooltip key={`${brand.id}-${index}`}>
                <TooltipTrigger asChild>
                  <div
                    className={`
                      transition-all duration-500 ease-out cursor-pointer transform-gpu
                      ${getCardScale(position)}
                      ${getCardOpacity(position)}
                      ${getCardZIndex(position)}
                      ${position === 0 ? 'drop-shadow-2xl' : 'drop-shadow-lg'}
                    `}
                    onClick={() => {
                      if (position !== 0) {
                        goToSlide(index);
                      } else {
                        handleBrandClick(brand.brand_name, brand.vendor_name);
                      }
                    }}
                  >
                    <div className={`
                      relative bg-gradient-to-br from-card via-card to-card/90
                      rounded-2xl border border-border/50 
                      backdrop-blur-sm
                      transition-all duration-500 ease-out
                      ${position === 0 
                        ? 'w-40 h-40 md:w-48 md:h-48 p-4 md:p-6 shadow-glow hover:border-primary/60' 
                        : 'w-28 h-28 md:w-36 md:h-36 p-3 md:p-4 hover:border-primary/40'
                      }
                      flex items-center justify-center group
                      hover:shadow-elegant hover:-translate-y-1
                      ${position === 0 
                        ? 'hover:scale-110 hover:shadow-primary/20' 
                        : 'hover:scale-105'
                      }
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                      active:scale-95
                    `}>
                      {/* Gradient overlay for enhanced visual depth */}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/5 to-transparent rounded-2xl" />
                      
                      {/* Content container */}
                      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                        {(brand.custom_logo_url || brand.logo_url) ? (
                          <div className="w-full h-full flex items-center justify-center bg-background/30 rounded-xl border border-border/20">
                            <img
                              src={brand.custom_logo_url || brand.logo_url || ''}
                              alt={`Logo da marca ${brand.brand_name}`}
                              className="w-full h-full object-contain aspect-square rounded-xl p-1 transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                          </div>
                        ) : (
                          <span className={`
                            text-foreground font-semibold text-center
                            transition-all duration-300 group-hover:text-primary
                            ${position === 0 ? 'text-base md:text-lg' : 'text-sm md:text-base'}
                          `}>
                            {brand.brand_name}
                          </span>
                        )}
                      </div>

                      {/* Active indicator for center card */}
                      {position === 0 && (
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-1 bg-primary rounded-full" />
                      )}
                    </div>
                  </div>
                </TooltipTrigger>
                
                <TooltipContent 
                  side="top" 
                  className="bg-popover/95 backdrop-blur-sm border border-border/50 shadow-elegant"
                >
                  <div className="text-center">
                    <p className="font-medium text-foreground">{brand.brand_name}</p>
                    {brand.vendor_name && brand.vendor_name !== brand.brand_name && (
                      <p className="text-xs text-muted-foreground mt-1">{brand.vendor_name}</p>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>

        {/* Enhanced Navigation Arrows */}
        {brands.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 
                bg-background/80 backdrop-blur-sm hover:bg-background/90 
                border border-border/20 hover:border-primary/40
                shadow-card hover:shadow-elegant
                transition-all duration-300 hover:scale-110"
              onClick={prevSlide}
              aria-label="Marca anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 
                bg-background/80 backdrop-blur-sm hover:bg-background/90
                border border-border/20 hover:border-primary/40
                shadow-card hover:shadow-elegant
                transition-all duration-300 hover:scale-110"
              onClick={nextSlide}
              aria-label="Próxima marca"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}

        {/* Enhanced Dots Indicator */}
        {brands.length > 1 && (
          <div className="flex justify-center mt-8 space-x-3">
            {brands.map((_, index) => (
              <button
                key={index}
                className={`
                  rounded-full transition-all duration-300 hover:scale-125
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
                  ${index === currentIndex 
                    ? 'w-8 h-2 bg-primary shadow-glow' 
                    : 'w-2 h-2 bg-muted-foreground/40 hover:bg-muted-foreground/60'
                  }
                `}
                onClick={() => goToSlide(index)}
                aria-label={`Ir para marca ${index + 1}`}
              />
            ))}
          </div>
        )}

        {/* Enhanced Auto-play Toggle */}
        <div className="absolute bottom-2 left-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs opacity-40 hover:opacity-100 transition-all duration-300
              bg-background/50 backdrop-blur-sm hover:bg-background/80
              border border-border/20 hover:border-primary/40"
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            aria-label={isAutoPlaying ? 'Pausar rotação automática' : 'Iniciar rotação automática'}
          >
            {isAutoPlaying ? 'Pausar' : 'Reproduzir'}
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default BrandCarousel;