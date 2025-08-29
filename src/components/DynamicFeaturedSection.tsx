import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import SkeletonCard from '@/components/SkeletonCard';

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

  const formattedProducts = formatProducts(products);

  useEffect(() => {
    const loadProducts = async () => {
      if (!collectionId) return;
      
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
          <h2 
            id={`${sectionName}-heading`} 
            className="text-3xl font-bold"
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
        
        {/* Products Grid */}
        <div className={gridClasses}>
          {loading ? (
            // Loading skeletons
            Array.from({ 
              length: layoutStyle === 'grid-4x4' ? 4 : layoutStyle === 'grid-2x2' ? 4 : 6 
            }).map((_, index) => (
              <SkeletonCard key={`${sectionName}-skeleton-${index}`} />
            ))
          ) : formattedProducts.length > 0 ? (
            // Display real products from collection
            formattedProducts.slice(0, layoutStyle === 'grid-4x4' ? 4 : layoutStyle === 'grid-2x2' ? 4 : 6).map((product) => (
              <div key={product.id} className="relative">
                <ProductCard 
                  {...product} 
                  showPrices={showPrices}
                  showDiscount={showDiscount}
                />
                {/* Add collection badge overlay if needed */}
                {sectionName === 'seminova' && (
                  <div className="absolute top-4 left-4 z-10">
                    <span 
                      className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm font-medium"
                      style={{ 
                        backgroundColor: visualTheme === 'colorful' ? accentColor : undefined,
                        color: visualTheme === 'colorful' ? '#fff' : undefined
                      }}
                    >
                      Seminova
                    </span>
                  </div>
                )}
              </div>
            ))
          ) : (
            // Empty state
            <div className="col-span-full text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">Nenhum produto disponível</h3>
                <p className="text-muted-foreground">
                  Os produtos desta coleção estão temporariamente indisponíveis.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Benefits Section for Seminova */}
        {sectionName === 'seminova' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="text-center p-6 bg-card rounded-lg">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Revisão Completa</h3>
              <p className="text-muted-foreground text-sm">Todas as bikes passam por inspeção técnica de 67 pontos</p>
            </div>
            
            <div className="text-center p-6 bg-card rounded-lg">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Garantia de 6 Meses</h3>
              <p className="text-muted-foreground text-sm">Confiança total com garantia estendida</p>
            </div>
            
            <div className="text-center p-6 bg-card rounded-lg">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Parcelamento</h3>
              <p className="text-muted-foreground text-sm">Até 12x sem juros no cartão</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};