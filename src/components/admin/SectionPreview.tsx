import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Monitor, Smartphone, ExternalLink, RefreshCw } from 'lucide-react';
import { DynamicFeaturedSection } from '@/components/DynamicFeaturedSection';
import { supabase } from '@/integrations/supabase/client';

interface Product {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number;
  images: any; // Changed from any[] to any to match Supabase Json type
  available: boolean;
  vendor?: string;
  product_type?: string;
  tags?: string[];
}

interface SectionPreviewProps {
  title: string;
  collectionId: string;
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

  // Mock function to load products for preview
  const loadProductsForSection = async (collectionId: string): Promise<Product[]> => {
    try {
      // Get product IDs from the collection
      const { data: productIds, error: collectionError } = await supabase
        .from('product_collections')
        .select('product_id')
        .eq('collection_id', collectionId);

      if (collectionError) throw collectionError;

      if (!productIds || productIds.length === 0) {
        // Return mock products if no real products found
        return getMockProducts();
      }

      // Get actual products
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds.map(p => p.product_id))
        .eq('available', true)
        .limit(6);

      if (productsError) throw productsError;

      return products || getMockProducts();
    } catch (error) {
      console.error('Error loading preview products:', error);
      return getMockProducts();
    }
  };

  // Mock products for preview
  const getMockProducts = (): Product[] => [
    {
      id: 'preview-1',
      title: 'Bicicleta Speed Elite',
      price: 8500,
      compare_at_price: 10000,
      images: [{ src: '/placeholder.svg' }],
      available: true,
      vendor: 'Pinarello',
      product_type: 'Speed',
      tags: ['premium', 'carbono']
    },
    {
      id: 'preview-2',
      title: 'MTB Trail Pro',
      price: 6200,
      compare_at_price: 7500,
      images: [{ src: '/placeholder.svg' }],
      available: true,
      vendor: 'Scott',
      product_type: 'MTB',
      tags: ['trail', 'premium']
    },
    {
      id: 'preview-3',
      title: 'Gravel Adventure',
      price: 9800,
      images: [{ src: '/placeholder.svg' }],
      available: true,
      vendor: 'Bianchi',
      product_type: 'Gravel',
      tags: ['gravel', 'aventura']
    }
  ];

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const openInHomepage = () => {
    window.open('/', '_blank');
  };

  if (!isVisible) return null;

  return (
    <Card className="border-0 shadow-card bg-gradient-subtle">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-secondary/50">
              {viewMode === 'desktop' ? (
                <Monitor className="w-4 h-4 text-secondary-foreground" />
              ) : viewMode === 'tablet' ? (
                <Monitor className="w-4 h-4 text-secondary-foreground scale-75" />
              ) : (
                <Smartphone className="w-4 h-4 text-secondary-foreground" />
              )}
            </div>
            <div>
              <CardTitle className="text-lg">Preview</CardTitle>
              <p className="text-sm text-muted-foreground">
                Visualização em tempo real
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {title || 'Nova Seção'}
            </Badge>
            
            <div className="flex border rounded-lg bg-background p-1">
              <Button
                variant={viewMode === 'desktop' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('desktop')}
                className="h-7 px-2 text-xs"
              >
                <Monitor className="w-3 h-3" />
                <span className="ml-1 hidden sm:inline">Desktop</span>
              </Button>
              <Button
                variant={viewMode === 'tablet' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('tablet')}
                className="h-7 px-2 text-xs"
              >
                <Monitor className="w-3 h-3 scale-75" />
                <span className="ml-1 hidden lg:inline">Tablet</span>
              </Button>
              <Button
                variant={viewMode === 'mobile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('mobile')}
                className="h-7 px-2 text-xs"
              >
                <Smartphone className="w-3 h-3" />
                <span className="ml-1 hidden sm:inline">Mobile</span>
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>

            <Button
              variant="ghost" 
              size="sm"
              onClick={openInHomepage}
              className="h-8 w-8 p-0"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div 
          className={`
            preview-container overflow-auto rounded-lg border bg-background transition-all duration-300 mx-auto
            ${viewMode === 'desktop' ? 'w-full max-w-none' : 
              viewMode === 'tablet' ? 'w-[768px] max-w-[768px]' : 
              'w-[375px] max-w-[375px]'}
          `}
          style={{
            minHeight: viewMode === 'desktop' ? '600px' : viewMode === 'tablet' ? '650px' : '700px'
          }}
        >
          <div className="preview-content">
            <DynamicFeaturedSection
              key={`preview-${refreshKey}`}
              title={title || 'Preview da Seção'}
              collectionId={collectionId || 'mock-collection'}
              sectionName={sectionName || 'preview'}
              visualSettings={visualSettings}
              loadProductsForSection={loadProductsForSection}
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span>Preview atualizado automaticamente</span>
            <Badge variant="outline" className="text-xs ml-2">
              {viewMode === 'desktop' ? 'Desktop (>1024px)' : 
               viewMode === 'tablet' ? 'Tablet (768px)' : 
               'Mobile (375px)'}
            </Badge>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={openInHomepage}
            className="text-xs"
          >
            <ExternalLink className="w-3 h-3 mr-1" />
            Ver na Homepage
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};