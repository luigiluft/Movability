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
    <TooltipProvider delayDuration={300}>
      <div 
        className="relative w-full max-w-6xl mx-auto"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Carousel Container */}
        <div className="relative h-72 md:h-88 flex items-center justify-center overflow-visible py-4">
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
                        ? 'w-48 h-48 md:w-56 md:h-56 p-2 md:p-3 shadow-glow hover:border-primary/60' 
                        : position === -1 || position === 1
                          ? 'w-36 h-36 md:w-42 md:h-42 p-2 md:p-2 hover:border-primary/40'
                          : 'w-28 h-28 md:w-32 md:h-32 p-1 md:p-2 hover:border-primary/40'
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
                      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-lg">
                        {(brand.custom_logo_url || brand.logo_url) ? (
                          <img
                            src={brand.custom_logo_url || brand.logo_url || ''}
                            alt={`Logo da marca ${brand.brand_name}`}
                            className="w-full h-full object-cover aspect-square rounded-lg transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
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
                  className="bg-gradient-to-br from-popover via-popover to-popover/95 
                    backdrop-blur-lg border-2 border-primary/20 shadow-2xl
                    animate-in fade-in-0 zoom-in-95 duration-200
                    data-[state=closed]:animate-out data-[state=closed]:fade-out-0 
                    data-[state=closed]:zoom-out-95 px-4 py-3 rounded-xl"
                  sideOffset={8}
                >
                  <div className="text-center space-y-1">
                    <p className="font-bold text-lg text-foreground tracking-wide">{brand.brand_name}</p>
                    {brand.vendor_name && brand.vendor_name !== brand.brand_name && (
                      <p className="text-sm text-primary/80 font-medium">{brand.vendor_name}</p>
                    )}
                    <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent mt-2" />
                    <p className="text-xs text-muted-foreground">Clique para ver produtos</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>

        {/* Permanent Brand Name Label */}
        <div className="flex justify-center mt-4 mb-8">
          <div className="relative">
            <div className="bg-gradient-to-r from-primary/10 via-primary/20 to-primary/10 
              backdrop-blur-sm rounded-full px-6 py-3 border border-primary/30
              shadow-lg shadow-primary/10 transition-all duration-500 ease-out">
              <h3 className="text-xl md:text-2xl font-bold text-center text-foreground 
                tracking-wide transition-all duration-300">
                {getVisibleBrands().find(({ position }) => position === 0)?.brand.brand_name || ''}
              </h3>
              {getVisibleBrands().find(({ position }) => position === 0)?.brand.vendor_name && 
               getVisibleBrands().find(({ position }) => position === 0)?.brand.vendor_name !== 
               getVisibleBrands().find(({ position }) => position === 0)?.brand.brand_name && (
                <p className="text-sm text-primary/70 text-center font-medium mt-1 transition-all duration-300">
                  {getVisibleBrands().find(({ position }) => position === 0)?.brand.vendor_name}
                </p>
              )}
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -top-1 -left-1 w-3 h-3 bg-primary/40 rounded-full animate-pulse" />
            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-primary/60 rounded-full animate-pulse delay-1000" />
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
          <div className="flex justify-center mt-6 space-x-3">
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