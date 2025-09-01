import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductCard from '@/components/ProductCard';
import BrandCard from '@/components/BrandCard';
import Newsletter from '@/components/Newsletter';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useProductFilter } from '@/hooks/useProductFilter';
import bikeCard1 from '@/assets/bike-card-1.jpg';
import bmcLogo from '/lovable-uploads/c3986245-5ece-4984-9e5a-855201aee6a7.png';
import bianchiLogo from '/lovable-uploads/70730e19-f5f8-4f58-9013-a8c97e9ce744.png';
import wilierLogo from '/lovable-uploads/689b6f7b-b63c-4100-a0fe-6675e01e4f7f.png';
import pinarelloLogo from '/lovable-uploads/a744b9b8-68a6-422c-98ae-4ca2d4614dea.png';
import scottLogo from '/lovable-uploads/3f2253c3-a7e3-48cb-8dc4-66c098236084.png';
import { useSeminovasProducts } from '@/hooks/useSeminovasProducts';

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
  const { products: seminovasProducts, loading: seminovasLoading } = useSeminovasProducts();
  
  // Extract banner and header data from sections
  const getBannerData = () => {
    const bannerSection = sections.find(s => s.section_key === 'promotional_banner');
    if (!bannerSection?.content_fields) return null;
    
    const fields: Record<string, string> = {};
    bannerSection.content_fields.forEach(f => {
      fields[f.field_key] = f.field_value || '';
    });
    
    if (fields.is_active === 'true') {
      return {
        title: fields.title || '',
        background_color: fields.background_color || '#000000',
        text_color: fields.text_color || '#ffffff',
        is_active: true
      };
    }
    return null;
  };
  
  const getHeaderData = () => {
    const headerSection = sections.find(s => s.section_key === 'header');
    if (!headerSection?.content_fields) return {};
    
    const fields: Record<string, string> = {};
    headerSection.content_fields.forEach(f => {
      fields[f.field_key] = f.field_value || '';
    });
    
    return {
      searchPlaceholder: fields.search_placeholder || "O que você está procurando?",
      languageDisplay: fields.language_display || "PT | BR",
      loginButtonText: fields.login_button_text || "Entrar",
      showAdminLink: fields.show_admin_link === 'true',
      showLanguage: fields.show_language === 'true'
    };
  };

  useEffect(() => {
    loadHeroSlides();
  }, [refreshKey]);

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
      inStock: product.available !== false,
      hasPrice: productPrice !== null && productPrice !== undefined,
      tags: product.tags || [],
      vendor: product.vendor
    };
  });

  const topBrands = [
    { name: "BMC", logo: bmcLogo },
    { name: "Bianchi", logo: bianchiLogo },
    { name: "Wilier", logo: wilierLogo },
    { name: "Pinarello", logo: pinarelloLogo },
    { name: "Scott", logo: scottLogo },
    { name: "Giant", logo: '/lovable-uploads/f3db7fda-3226-4153-8f8a-c4d367ae6a4b.png' }
  ];

  const getFieldValue = (sectionKey: string, fieldKey: string, defaultValue: string = '') => {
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

  const getBrandsGridClass = () => {
    if (previewMode === 'mobile') {
      return 'grid grid-cols-2 gap-4';
    } else if (previewMode === 'tablet') {
      return 'grid grid-cols-3 gap-4';
    }
    return 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4';
  };

  return (
    <div className={`relative bg-background rounded-lg border overflow-hidden ${previewMode === 'mobile' ? 'max-w-sm' : previewMode === 'tablet' ? 'max-w-2xl' : ''}`}>
      {/* Header - Now includes promotional banners */}
      <div className={`relative ${selectedSection?.section_key === 'promotional_banner' || selectedSection?.section_key === 'header' ? 'ring-2 ring-primary' : ''}`}>
        {(selectedSection?.section_key === 'promotional_banner' || selectedSection?.section_key === 'header') && renderSelectedSectionHighlight()}
        <Header 
          banner={getBannerData()}
          {...getHeaderData()}
        />
      </div>
      
      {/* Navigation Menu Section */}
      <div className={`relative ${selectedSection?.section_key === 'navigation_menu' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'navigation_menu' && renderSelectedSectionHighlight()}
        {/* Navigation menu will be rendered by DynamicNavigationMenu component within Header */}
      </div>
      
      {/* Hero Section */}
      <div className={`relative ${selectedSection?.section_key === 'hero' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'hero' && renderSelectedSectionHighlight()}
        <Hero />
      </div>

      {/* Most Requested Section */}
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

      {/* Seminovas Section */}
      <div className={`relative ${selectedSection?.section_key === 'seminovas' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'seminovas' && renderSelectedSectionHighlight()}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">
                {getFieldValue('seminovas', 'title', 'Coleção Seminova')}
              </h2>
              <Button variant="ghost" className="text-primary font-semibold hover:text-primary/80">
                {getFieldValue('seminovas', 'button_text', 'Ver Todas')} →
              </Button>
            </div>
            
            <div className={getResponsiveGridClass('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6')}>
              {seminovasLoading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <div className="aspect-[4/3] bg-muted"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-muted rounded mb-2"></div>
                      <div className="h-6 bg-muted rounded"></div>
                    </CardContent>
                  </Card>
                ))
              ) : seminovasProducts.length > 0 ? (
                seminovasProducts.slice(0, 6).map((product, index) => (
                  <div key={index} className="relative">
                    <ProductCard {...product} />
                    <div className="absolute top-4 left-4 z-10">
                      <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm font-medium">
                        Seminova
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Nenhum produto seminova disponível</h3>
                    <p className="text-muted-foreground">
                      Os produtos seminova estão temporariamente indisponíveis.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Top Brands Section */}
      <section className={`py-16 bg-secondary/30 relative ${selectedSection?.section_key === 'top_brands' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'top_brands' && renderSelectedSectionHighlight()}
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">
            {getFieldValue('top_brands', 'title', 'Top Marcas')}
          </h2>
          
          <div className={getBrandsGridClass()}>
            {topBrands.map((brand, index) => (
              <BrandCard key={index} {...brand} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className={`py-16 bg-background relative ${selectedSection?.section_key === 'testimonial' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'testimonial' && renderSelectedSectionHighlight()}
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <p className="text-sm uppercase tracking-wide text-muted-foreground mb-6">
              {getFieldValue('testimonial', 'section_label', 'NA IMPRENSA')}
            </p>
            <blockquote className="text-2xl md:text-3xl font-medium leading-relaxed mb-8">
              "{getFieldValue('testimonial', 'quote', 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.')}"
            </blockquote>
            <cite className="text-muted-foreground">
              — {getFieldValue('testimonial', 'source', 'Bikerumor.com')}
            </cite>
          </div>
        </div>
      </section>

      {/* Affiliates Section */}
      <section className={`py-16 bg-gradient-to-br from-primary/5 to-secondary/5 relative ${selectedSection?.section_key === 'affiliates' ? 'ring-2 ring-primary' : ''}`}>
        {selectedSection?.section_key === 'affiliates' && renderSelectedSectionHighlight()}
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">
              {getFieldValue('affiliates', 'title', 'Programa de Afiliados')}
            </h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              {getFieldValue('affiliates', 'description', 'Torne-se nosso parceiro e ganhe comissões vendendo nossas bicicletas premium.')}
            </p>
            <Button className="gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {getFieldValue('affiliates', 'button_text', 'Saiba Mais')}
            </Button>
          </div>
        </div>
      </section>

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