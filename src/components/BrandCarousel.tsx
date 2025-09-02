import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
    <div 
      className="relative w-full max-w-6xl mx-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Carousel Container */}
      <div className="relative h-56 md:h-72 flex items-center justify-center overflow-visible py-4">
        <div className="flex items-center justify-center space-x-6 md:space-x-10">
          {getVisibleBrands().map(({ brand, position, index }) => (
            <div
              key={`${brand.id}-${index}`}
              className={`
                transition-all duration-300 ease-out cursor-pointer transform-gpu
                ${getCardScale(position)}
                ${getCardOpacity(position)}
                ${getCardZIndex(position)}
                ${position === 0 ? 'shadow-2xl' : 'shadow-lg'}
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
                bg-card rounded-xl border border-border 
                hover:border-primary transition-all duration-300 ease-out
                ${position === 0 
                  ? 'w-40 h-40 md:w-48 md:h-48 p-4 md:p-6' 
                  : 'w-28 h-28 md:w-36 md:h-36 p-3 md:p-4'
                }
                flex items-center justify-center group
                hover:shadow-2xl
                ${position === 0 
                  ? 'hover:scale-110' 
                  : 'hover:scale-105'
                }
              `}>
                <div className="w-full h-full flex items-center justify-center overflow-hidden">
                  {(brand.custom_logo_url || brand.logo_url) ? (
                    <div className="w-full h-full flex items-center justify-center bg-background/50 rounded-lg">
                      <img
                        src={brand.custom_logo_url || brand.logo_url || ''}
                        alt={brand.brand_name}
                        className="w-full h-full object-cover aspect-square rounded-lg"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <span className={`
                      text-foreground font-semibold text-center
                      ${position === 0 ? 'text-base md:text-lg' : 'text-sm md:text-base'}
                    `}>
                      {brand.brand_name}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      {brands.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm hover:bg-background/90"
            onClick={prevSlide}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm hover:bg-background/90"
            onClick={nextSlide}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>
      )}

      {/* Dots Indicator */}
      {brands.length > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          {brands.map((_, index) => (
            <button
              key={index}
              className={`
                w-2 h-2 rounded-full transition-all duration-300
                ${index === currentIndex 
                  ? 'bg-primary scale-125' 
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                }
              `}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
      )}

      {/* Auto-play Toggle */}
      <div className="absolute bottom-0 left-0">
        <Button
          variant="ghost"
          size="sm"
          className="text-xs opacity-50 hover:opacity-100"
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
        >
          {isAutoPlaying ? 'Pause' : 'Play'}
        </Button>
      </div>
    </div>
  );
};

export default BrandCarousel;