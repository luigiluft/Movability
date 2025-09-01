import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductCard from '@/components/ProductCard';
import BrandCard from '@/components/BrandCard';
import Newsletter from '@/components/Newsletter';
import Footer from '@/components/Footer';
import { SeminovasSection } from '@/components/SeminovasSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useProductFilter } from '@/hooks/useProductFilter';
import { useSyncedCMSContent } from '@/hooks/useSyncedCMSContent';
import { useSiteSections } from '@/hooks/useSiteSections';
import { DynamicFeaturedSection } from '@/components/DynamicFeaturedSection';
import DynamicTestimonialSection from '@/components/DynamicTestimonialSection';
import DynamicTopBrandsSection from '@/components/DynamicTopBrandsSection';
import PromotionalBannerSection from '@/components/PromotionalBannerSection';
import NavigationMenuSection from '@/components/NavigationMenuSection';
import HeroSection from '@/components/HeroSection';
import HeaderSection from '@/components/HeaderSection';
import NewsletterSection from '@/components/NewsletterSection';
import AffiliatesSection from '@/components/AffiliatesSection';
import bikeCard1 from '@/assets/bike-card-1.jpg';

interface SiteSection {
  id: string;
  section_key: string;
  section_title: string;
  section_type: string;
  is_active: boolean;
  sort_order: number;
  content_fields?: ContentField[];
}

interface ContentField {
  id: string;
  field_key: string;
  field_type: string;
  field_label: string;
  field_value: string;
  field_description?: string;
  is_required: boolean;
  sort_order: number;
}

interface RealSitePreviewProps {
  sections: SiteSection[];
  selectedSection: SiteSection | null;
  refreshKey: number;
  previewMode?: 'desktop' | 'tablet' | 'mobile';
}

export const RealSitePreview = ({ sections, selectedSection, refreshKey, previewMode = 'desktop' }: RealSitePreviewProps) => {
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const { products, loading: productsLoading } = useProductFilter();
  
  // Use centralized synced CMS content for perfect consistency
  const { 
    content: cmsContent, 
    headerData, 
    banner, 
    loading: cmsLoading,
    lastUpdate
  } = useSyncedCMSContent('homepage');
  
  // Load active site sections in correct order
  const { sections: activeSiteSections, loading: sectionsLoading } = useSiteSections({ enableRealTime: true });

  useEffect(() => {
    loadHeroSlides();
  }, [refreshKey, lastUpdate]); // React to both refresh key and CMS updates

  const loadHeroSlides = async () => {
    try {
      const { data, error } = await supabase
        .from('hero_slides')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');

      if (error) throw error;
      
      setHeroSlides(data || []);
    } catch (error) {
      console.error('Error loading hero slides:', error);
      // Set fallback data with realistic hero content
      setHeroSlides([
        {
          id: 'fallback-1',
          image_url: '/lovable-uploads/hero-bike.jpg',
          title: 'Descubra Nossa Coleção Premium',
          subtitle: 'Bicicletas de alta qualidade para todos os perfis',
          button_text: 'Ver Produtos',
          button_link: '/produtos',
          is_active: true,
          sort_order: 0
        }
      ]);
    }
  };

  // Format products for display
  const formattedProducts = products.map(product => {
    const productImages = Array.isArray(product.images) ? product.images : [];
    const firstImage = productImages.length > 0 && typeof productImages[0] === 'object' && productImages[0] !== null 
      ? (productImages[0] as any).src || bikeCard1 
      : bikeCard1;
    
    const productPrice = product.price;
    const comparePrice = product.compare_at_price;

    const discountPercent = comparePrice && productPrice && comparePrice > productPrice
      ? Math.round(((comparePrice - productPrice) / comparePrice) * 100)
      : undefined;

    return {
      id: product.id,
      variantId: product.default_variant_id,
      productId: product.id,
      shopifyId: product.shopify_id,
      image: firstImage,
      category: product.product_type || "Bicicletas",
      title: product.title,
      description: product.title,
      originalPrice: comparePrice && comparePrice > productPrice ? comparePrice : undefined,
      price: productPrice || 0,
      discount: discountPercent,
      isNew: new Date(product.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      available: product.available !== false,
      hasPrice: productPrice !== null && productPrice !== undefined,
      tags: product.tags || [],
      vendor: product.vendor
    };
  });


  const getFieldValue = (sectionKey: string, fieldKey: string, defaultValue: string = '') => {
    // First try to get from CMS content (real-time data)
    const cmsKey = `${sectionKey}_${fieldKey}`;
    if (cmsContent && cmsContent[cmsKey]) {
      return cmsContent[cmsKey];
    }
    
    // Fallback to sections prop
    const section = sections.find(s => s.section_key === sectionKey);
    const field = section?.content_fields?.find(f => f.field_key === fieldKey);
    return field?.field_value || defaultValue;
  };

  const renderSelectedSectionHighlight = () => {
    if (!selectedSection) return null;

    return (
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-primary/5 border-2 border-primary/30 rounded-lg"></div>
        <div className="absolute top-2 left-2">
          <Badge className="bg-primary text-primary-foreground">
            Editando: {selectedSection.section_title}
          </Badge>
        </div>
      </div>
    );
  };

  const getResponsiveGridClass = (defaultClass: string) => {
    if (previewMode === 'mobile') {
      return 'grid grid-cols-1 gap-6';
    } else if (previewMode === 'tablet') {
      return 'grid grid-cols-1 md:grid-cols-2 gap-6';
    }
    return defaultClass;
  };


  // Component mapping for dynamic sections
  const sectionComponentMap: Record<string, () => JSX.Element | null> = {
    promotional_banner: () => (
      <div className={`relative ${selectedSection?.section_key === 'promotional_banner' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'promotional_banner' && renderSelectedSectionHighlight()}
        {/* Promotional banner is now handled within Header component or as separate section */}
        {banner && (
          <div 
            className="border-b"
            style={{ 
              backgroundColor: banner.background_color,
              color: banner.text_color 
            }}
          >
            <div className="container mx-auto px-4 sm:px-4 py-2 sm:py-2.5">
              <p className="text-xs sm:text-sm text-center font-medium line-clamp-2 leading-relaxed">
                {banner.title}
              </p>
            </div>
          </div>
        )}
      </div>
    ),
    hero: () => (
      <div className={`relative ${selectedSection?.section_key === 'hero' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'hero' && renderSelectedSectionHighlight()}
        <Hero />
      </div>
    ),
    navigation_menu: () => (
      <div className={`relative ${selectedSection?.section_key === 'navigation_menu' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'navigation_menu' && renderSelectedSectionHighlight()}
        {/* Navigation menu is handled within Header component */}
        <div className="border-t border-border/30 py-2 sm:py-3">
          {/* DynamicNavigationMenu is rendered inside Header */}
        </div>
      </div>
    ),
    most_requested: () => (
      <section className={`py-16 relative ${selectedSection?.section_key === 'most_requested' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'most_requested' && renderSelectedSectionHighlight()}
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">
              {getFieldValue('most_requested', 'title', 'Mais Solicitados')}
            </h2>
            <Button variant="ghost" className="text-primary font-semibold hover:text-primary/80">
              {getFieldValue('most_requested', 'button_text', 'Ver Todas as Bikes')} →
            </Button>
          </div>
          
          <div className={getResponsiveGridClass('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6')}>
            {productsLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <Card key={index} className="animate-pulse">
                  <div className="aspect-[4/3] bg-muted"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-6 bg-muted rounded"></div>
                  </CardContent>
                </Card>
              ))
            ) : formattedProducts.length > 0 ? (
              formattedProducts.slice(0, 6).map((bike, index) => (
                <ProductCard key={index} {...bike} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Nenhum produto disponível</h3>
                  <p className="text-muted-foreground">
                    Os produtos estão sendo carregados. Tente novamente em alguns instantes.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    ),
    seminovas: () => (
      <div className={`relative ${selectedSection?.section_key === 'seminovas' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'seminovas' && renderSelectedSectionHighlight()}
        <SeminovasSection />
      </div>
    ),
    top_brands: () => (
      <div className={`relative ${selectedSection?.section_key === 'top_brands' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'top_brands' && renderSelectedSectionHighlight()}
        <DynamicTopBrandsSection />
      </div>
    ),
    testimonials: () => (
      <div className={`relative ${selectedSection?.section_key === 'testimonials' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'testimonials' && renderSelectedSectionHighlight()}
        <DynamicTestimonialSection />
      </div>
    ),
    header: () => (
      <div className={`relative ${selectedSection?.section_key === 'header' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'header' && renderSelectedSectionHighlight()}
        <Header />
      </div>
    ),
    newsletter: () => (
      <div className={`relative ${selectedSection?.section_key === 'newsletter' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'newsletter' && renderSelectedSectionHighlight()}
        <Newsletter />
      </div>
    ),
    footer: () => (
      <div className={`relative ${selectedSection?.section_key === 'footer' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'footer' && renderSelectedSectionHighlight()}
        <Footer />
      </div>
    )
  };

  // Render dynamic sections based on active site sections
  const renderDynamicSections = () => {
    if (sectionsLoading) return null;
    
    return activeSiteSections.map((section) => {
      const ComponentRenderer = sectionComponentMap[section.section_key];
      if (ComponentRenderer) {
        return <div key={section.id}>{ComponentRenderer()}</div>;
      }
      return null;
    });
  };


  return (
    <div className={`relative bg-background rounded-lg border overflow-hidden ${previewMode === 'mobile' ? 'max-w-sm' : previewMode === 'tablet' ? 'max-w-2xl' : ''}`}>
      {/* Header - Always visible, not part of dynamic sections */}
      <div className={`relative ${selectedSection?.section_key === 'header' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'header' && renderSelectedSectionHighlight()}
        <Header 
          searchPlaceholder={headerData.searchPlaceholder}
          languageDisplay={headerData.languageDisplay}
          loginButtonText={headerData.loginButtonText}
          showAdminLink={headerData.showAdminLink}
          showLanguage={headerData.showLanguage}
        />
      </div>

      {/* Dynamic Site Sections (ordered by sort_order, only active ones) */}
      {renderDynamicSections()}

      {/* Fallback: Default sections if no site sections exist */}
      {!sectionsLoading && activeSiteSections.length === 0 && (
        <>
          <section className={`py-16 relative ${selectedSection?.section_key === 'most_requested' ? 'ring-2 ring-primary' : ''}`}>
            {selectedSection?.section_key === 'most_requested' && renderSelectedSectionHighlight()}
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold">
                  {getFieldValue('most_requested', 'title', 'Mais Solicitados')}
                </h2>
                <Button variant="ghost" className="text-primary font-semibold hover:text-primary/80">
                  {getFieldValue('most_requested', 'button_text', 'Ver Todas as Bikes')} →
                </Button>
              </div>
              
              <div className={getResponsiveGridClass('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6')}>
                {productsLoading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <Card key={index} className="animate-pulse">
                      <div className="aspect-[4/3] bg-muted"></div>
                      <CardContent className="p-4">
                        <div className="h-4 bg-muted rounded mb-2"></div>
                        <div className="h-6 bg-muted rounded"></div>
                      </CardContent>
                    </Card>
                  ))
                ) : formattedProducts.length > 0 ? (
                  formattedProducts.slice(0, 6).map((bike, index) => (
                    <ProductCard key={index} {...bike} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div className="max-w-md mx-auto">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Nenhum produto disponível</h3>
                      <p className="text-muted-foreground">
                        Os produtos estão sendo carregados. Tente novamente em alguns instantes.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
          
          <div className={`relative ${selectedSection?.section_key === 'seminovas' ? 'ring-2 ring-primary' : ''}`}>
            {selectedSection?.section_key === 'seminovas' && renderSelectedSectionHighlight()}
            <SeminovasSection />
          </div>

          <div className={`relative ${selectedSection?.section_key === 'top_brands' ? 'ring-2 ring-primary' : ''}`}>
            {selectedSection?.section_key === 'top_brands' && renderSelectedSectionHighlight()}
            <DynamicTopBrandsSection />
          </div>

          <div className={`relative ${selectedSection?.section_key === 'testimonials' ? 'ring-2 ring-primary' : ''}`}>
            {selectedSection?.section_key === 'testimonials' && renderSelectedSectionHighlight()}
            <DynamicTestimonialSection />
          </div>

          <div className={`relative ${selectedSection?.section_key === 'affiliates' ? 'ring-2 ring-primary' : ''}`}>
            {selectedSection?.section_key === 'affiliates' && renderSelectedSectionHighlight()}
            <AffiliatesSection />
          </div>
        </>
      )}

      {/* Newsletter Section */}
      <div className={`relative ${selectedSection?.section_key === 'newsletter' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'newsletter' && renderSelectedSectionHighlight()}
        <Newsletter />
      </div>

      {/* Footer */}
      <div className={`relative ${selectedSection?.section_key === 'footer' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'footer' && renderSelectedSectionHighlight()}
        <Footer />
      </div>
    </div>
  );
};