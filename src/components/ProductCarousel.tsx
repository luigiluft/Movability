import React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import ProductCard from '@/components/ProductCard';
import SkeletonCard from '@/components/SkeletonCard';
import Autoplay from "embla-carousel-autoplay";

interface Product {
  id: string;
  variantId?: string;
  productId?: string;
  shopifyId?: string;
  image: string;
  category?: string;
  title: string;
  description?: string;
  originalPrice?: number;
  price: number;
  discount?: number;
  isNew?: boolean;
  inStock?: boolean;
  hasPrice?: boolean;
  tags?: string[];
  vendor?: string;
  isSeminova?: boolean;
}

interface ProductCarouselProps {
  products: Product[];
  loading?: boolean;
  showPrices?: boolean;
  showDiscount?: boolean;
  autoplay?: boolean;
  autoplayDelay?: number;
  className?: string;
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({
  products,
  loading = false,
  showPrices = true,
  showDiscount = true,
  autoplay = false,
  autoplayDelay = 4000,
  className = ""
}) => {
  const autoplayPlugin = React.useRef(
    Autoplay({ delay: autoplayDelay, stopOnInteraction: true })
  );

  // Show skeleton cards while loading
  if (loading) {
    return (
      <div className={`w-full ${className}`}>
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <CarouselItem 
                key={`skeleton-${index}`} 
                className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3"
              >
                <SkeletonCard />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex" />
          <CarouselNext className="hidden md:flex" />
        </Carousel>
      </div>
    );
  }

  // Show empty state if no products
  if (!products || products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Nenhum produto encontrado.</p>
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`}>
      <Carousel
        opts={{
          align: "start",
          loop: products.length > 3,
        }}
        plugins={autoplay ? [autoplayPlugin.current] : []}
        className="w-full"
        onMouseEnter={autoplay ? () => autoplayPlugin.current.stop() : undefined}
        onMouseLeave={autoplay ? () => autoplayPlugin.current.play() : undefined}
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {products.map((product) => (
            <CarouselItem 
              key={product.id} 
              className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3"
            >
              <div className="h-full">
                <ProductCard
                  id={product.id}
                  variantId={product.variantId}
                  image={product.image}
                  category={product.category || "Produto"}
                  title={product.title}
                  description={product.description || product.title}
                  originalPrice={product.originalPrice}
                  price={product.price}
                  discount={product.discount}
                  isNew={product.isNew}
                  inStock={product.inStock}
                  showPrices={showPrices}
                  showDiscount={showDiscount}
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex -left-4 lg:-left-6" />
        <CarouselNext className="hidden md:flex -right-4 lg:-right-6" />
      </Carousel>
    </div>
  );
};

export default ProductCarousel;