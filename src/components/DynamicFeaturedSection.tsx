import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import ProductCarousel from '@/components/ProductCarousel';
import { supabase } from '@/integrations/supabase/client';

interface Product {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number;
  images?: any[];
  available: boolean;
  vendor?: string;
  tags?: string[];
  variants?: any[];
  description?: string;
  product_type?: string;
}

interface DynamicFeaturedSectionProps {
  title: string;
  collectionId: string;
  sectionName: string;
  visualSettings?: {
    visual_theme?: string;
    layout_style?: string;
    accent_color?: string;
    spacing?: string;
    show_prices?: boolean;
    show_discount?: boolean;
  };
  loadProductsForSection: (collectionId: string) => Promise<Product[]>;
}

export const DynamicFeaturedSection = ({ 
  title, 
  collectionId, 
  sectionName,
  visualSettings = {},
  loadProductsForSection 
}: DynamicFeaturedSectionProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Get layout and theme configurations
  const layoutStyle = visualSettings.layout_style || 'grid-3x3';
  const visualTheme = visualSettings.visual_theme || 'light';
  const spacing = visualSettings.spacing || 'normal';
  const accentColor = visualSettings.accent_color || '#6BA14A';
  const showPrices = visualSettings.show_prices ?? true;
  const showDiscount = visualSettings.show_discount ?? true;

  // Format products for display
  const formatProducts = (products: Product[]) => {
    return products.map(product => ({
      ...product,
      image: product.images && product.images.length > 0 
        ? (typeof product.images[0] === 'object' && product.images[0]?.src 
           ? product.images[0].src 
           : product.images[0])
        : '/placeholder.svg',
      description: product.description || 'Produto de alta qualidade',
      originalPrice: product.compare_at_price || undefined,
      discount: product.compare_at_price 
        ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
        : undefined,
      isNew: false,
      category: product.product_type || product.vendor || 'Produto'
    }));
  };

  // Dynamic grid classes based on layout
  const getGridClasses = () => {
    switch (layoutStyle) {
      case 'grid-2x2':
        return 'grid-cols-1 md:grid-cols-2';
      case 'grid-3x3':
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
      case 'grid-4x4':
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
      case 'carousel':
        return 'flex overflow-x-auto gap-6 pb-4';
      case 'list':
        return 'grid-cols-1';
      default:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    }
  };

  // Dynamic spacing classes
  const getSpacingClasses = () => {
    switch (spacing) {
      case 'compact':
        return 'py-8 gap-4';
      case 'normal':
        return 'py-16 gap-6';
      case 'spacious':
        return 'py-24 gap-8';
      default:
        return 'py-16 gap-6';
    }
  };

  // Theme-based background classes
  const getThemeClasses = () => {
    switch (visualTheme) {
      case 'dark':
        return 'bg-slate-900 text-white';
      case 'colorful':
        return 'bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20';
      default:
        return 'bg-muted/30';
    }
  };

  const formattedProducts = useMemo(() => {
    return products.map(product => ({
      id: product.id,
      variantId: product.variants?.[0]?.id,
      image: product.images && product.images.length > 0 
        ? (typeof product.images[0] === 'object' && product.images[0]?.src 
           ? product.images[0].src 
           : product.images[0])
        : '/placeholder.svg',
      title: product.title,
      description: product.description || 'Produto de alta qualidade',
      price: product.price,
      originalPrice: product.compare_at_price || undefined,
      discount: product.compare_at_price 
        ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
        : undefined,
      isNew: false,
      category: product.product_type || product.vendor || 'Produto',
      inStock: product.available,
      hasPrice: product.price !== null && product.price !== undefined
    }));
  }, [products]);

  // Load products with real-time sync
  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const data = await loadProductsForSection(collectionId);
        setProducts(data);
      } catch (error) {
        console.error('Error loading products for section:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [collectionId, loadProductsForSection]);

  // Listen for real-time product updates
  useEffect(() => {
    const channel = supabase
      .channel('products_updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'products'
      }, () => {
        // Reload products when they change
        const loadProducts = async () => {
          try {
            const data = await loadProductsForSection(collectionId);
            setProducts(data);
          } catch (error) {
            console.error('Error reloading products:', error);
          }
        };
        loadProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [collectionId, loadProductsForSection]);

  // Build dynamic classes
  const sectionClasses = `${getSpacingClasses()} ${getThemeClasses()}`;
  const gridClasses = layoutStyle === 'carousel' 
    ? getGridClasses() 
    : `grid ${getGridClasses()} ${getSpacingClasses()}`;

  return (
    <section 
      className={sectionClasses}
      aria-labelledby={`${sectionName}-heading`}
      style={{ '--accent-color': accentColor } as React.CSSProperties}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex-1"></div>
          <h2 
            id={`${sectionName}-heading`} 
            className="text-3xl font-bold text-center flex-1"
            style={{ color: visualTheme === 'colorful' ? accentColor : undefined }}
          >
            {title}
          </h2>
          <div className="flex items-center gap-4">
            {products.length > 0 && (
              <Button 
                variant="ghost" 
                className="text-primary font-semibold hover:text-primary/80"
                aria-label={`Ver toda ${title.toLowerCase()}`}
                style={{ 
                  color: visualTheme === 'colorful' ? accentColor : undefined,
                  borderColor: visualTheme === 'colorful' ? accentColor : undefined
                }}
              >
                Ver Todas ({products.length}) →
              </Button>
            )}
          </div>
        </div>
        
        <ProductCarousel
          products={formattedProducts}
          loading={loading}
          showPrices={showPrices}
          showDiscount={showDiscount}
          autoplay={true}
          autoplayDelay={5000}
        />
      </div>
    </section>
  );
};