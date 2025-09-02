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
      <div className="relative h-32 md:h-40 flex items-center justify-center overflow-hidden">
        <div className="flex items-center justify-center space-x-4 md:space-x-8">
          {getVisibleBrands().map(({ brand, position, index }) => (
            <div
              key={`${brand.id}-${index}`}
              className={`
                transition-all duration-500 ease-out cursor-pointer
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
                hover:border-primary/50 transition-all duration-300
                ${position === 0 
                  ? 'w-28 h-28 md:w-36 md:h-36 p-4 md:p-6' 
                  : 'w-20 h-20 md:w-24 md:h-24 p-3 md:p-4'
                }
                flex items-center justify-center
                hover:shadow-xl hover:scale-105
              `}>
                <div className="w-full h-full flex flex-col items-center justify-center">
                  {(brand.custom_logo_url || brand.logo_url) ? (
                    <img
                      src={brand.custom_logo_url || brand.logo_url || ''}
                      alt={brand.brand_name}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <span className={`
                      text-foreground font-semibold text-center
                      ${position === 0 ? 'text-sm md:text-base' : 'text-xs md:text-sm'}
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