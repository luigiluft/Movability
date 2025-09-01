import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import BrandCard from "@/components/BrandCard";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import ScrollToTop from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";
import SkeletonCard from "@/components/SkeletonCard";
import { CollectionNav } from "@/components/CollectionNav";

import { DynamicFeaturedSection } from '@/components/DynamicFeaturedSection';
import { SeminovasSection } from '@/components/SeminovasSection';
import { useFeaturedSections } from '@/hooks/useFeaturedSections';
import { useProductFilter } from '@/hooks/useProductFilter';
import DynamicTestimonialSection from '@/components/DynamicTestimonialSection';
import DynamicTopBrandsSection from '@/components/DynamicTopBrandsSection';
import AffiliatesSection from '@/components/AffiliatesSection';
import PromotionalBannerSection from '@/components/PromotionalBannerSection';
import NavigationMenuSection from '@/components/NavigationMenuSection';
import HeaderSection from '@/components/HeaderSection';
import NewsletterSection from '@/components/NewsletterSection';
import FooterSection from '@/components/FooterSection';
import { useSyncedCMSContent } from '@/hooks/useSyncedCMSContent';
import { useContentSync } from '@/hooks/useContentSync';
import { useSiteSections } from '@/hooks/useSiteSections';
import bikeCard1 from "@/assets/bike-card-1.jpg";
import bikeCard2 from "@/assets/bike-card-2.jpg";
import bikeCard3 from "@/assets/bike-card-3.jpg";
import bmcLogo from "/lovable-uploads/c3986245-5ece-4984-9e5a-855201aee6a7.png";
import bianchiLogo from "/lovable-uploads/70730e19-f5f8-4f58-9013-a8c97e9ce744.png";
import wilierLogo from "/lovable-uploads/689b6f7b-b63c-4100-a0fe-6675e01e4f7f.png";
import pinarelloLogo from "/lovable-uploads/a744b9b8-68a6-422c-98ae-4ca2d4614dea.png";
import scottLogo from "/lovable-uploads/3f2253c3-a7e3-48cb-8dc4-66c098236084.png";
import giantLogo from "/lovable-uploads/f3db7fda-3226-4153-8f8a-c4d367ae6a4b.png";
import teamBikesPhoto from "@/assets/team-bikes-photo.jpg";
import servicesPhoto from "@/assets/services-photo.jpg";

const Index = () => {
  const { sections, loadProductsForSection } = useFeaturedSections();
  const {
    products,
    loading,
    selectedCollection,
    handleCollectionChange,
    productCount
  } = useProductFilter();
  
  // Load active site sections in correct order
  const { sections: siteSections, loading: siteSectionsLoading } = useSiteSections({ enableRealTime: true });

  // Use centralized synced CMS content for perfect consistency
  const { 
    headerData, 
    banner, 
    getContent, 
    getSectionContent, 
    loading: cmsLoading 
  } = useSyncedCMSContent();
  
  // Enable content synchronization with auto-reload on changes
  useContentSync({
    enableRealTime: true
  });

  // Format products for display with fallback image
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

  // Get products for specific section
  const getProductsForSection = (collectionId?: string) => {
    if (!collectionId) return formattedProducts.slice(0, 6);
    return formattedProducts.filter(product => 
      product.category === collectionId || 
      product.tags?.includes(collectionId)
    ).slice(0, 6);
  };

  const featuredProducts = formattedProducts.slice(0, 6);

  // Component mapping for dynamic sections
  const sectionComponentMap: Record<string, () => JSX.Element> = {
    promotional_banner: () => <PromotionalBannerSection />,
    header: () => <HeaderSection />,
    navigation_menu: () => <NavigationMenuSection />,
    hero: () => <Hero />,
    seminovas: () => <SeminovasSection />,
    most_requested: () => (
      <DynamicFeaturedSection
        title="Todos os Produtos"
        collectionId={getSectionContent('most_requested', 'collection_id', "")}
        sectionName="most_requested"
        loadProductsForSection={loadProductsForSection}
      />
    ),
    top_brands: () => <DynamicTopBrandsSection />,
    testimonials: () => <DynamicTestimonialSection />,
    affiliates: () => <AffiliatesSection />,
    newsletter: () => <NewsletterSection />,
    footer: () => <FooterSection />
  };

  // Render dynamic sections based on site_sections
  const renderDynamicSections = () => {
    if (siteSectionsLoading) return null;
    
    return siteSections.map((section) => {
      const ComponentRenderer = sectionComponentMap[section.section_key];
      if (ComponentRenderer) {
        return <div key={section.id}>{ComponentRenderer()}</div>;
      }
      return null;
    });
  };

  return (
    <>
      <Helmet>
        <title>Barcellos - Bikes Premium | Sua próxima bike, a um clique de distância</title>
        <meta 
          name="description" 
          content="Descubra bikes premium das melhores marcas mundiais: Pinarello, Bianchi, BMC, Scott. Ofertas exclusivas, frete grátis acima de R$ 2.500. Qualidade WorldTour." 
        />
        <meta name="keywords" content="bikes premium, bicicletas speed, MTB, gravel, e-bikes, Pinarello, Bianchi, BMC, Scott, Giant, Wilier" />
        <meta property="og:title" content="Barcellos - Bikes Premium | WorldTour Quality" />
        <meta property="og:description" content="Bikes autênticas das equipes profissionais. Descubra a elite do ciclismo com qualidade WorldTour." />
        <meta property="og:type" content="website" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="canonical" href="https://barcellos.com" />
      </Helmet>

      {/* Dynamic Sections */}
      {renderDynamicSections()}

      {/* Fallback content if no dynamic sections */}
      {!siteSectionsLoading && siteSections.length === 0 && (
        <>
          <Header />
          <DynamicFeaturedSection
            title="Todos os Produtos"
            collectionId={getSectionContent('most_requested', 'collection_id', "")}
            sectionName="most_requested"
            loadProductsForSection={loadProductsForSection}
          />

          <DynamicTopBrandsSection />
          
          {sections?.map((section) => (
            <DynamicFeaturedSection
              key={section.id}
              title={section.title}
              collectionId={section.collection_id || ""}
              sectionName={section.section_name}
              loadProductsForSection={loadProductsForSection}
              visualSettings={{
                show_prices: section.show_prices,
                show_discount: section.show_discount,
                accent_color: section.accent_color,
                visual_theme: section.visual_theme,
                layout_style: section.layout_style,
                spacing: section.spacing
              }}
            />
          ))}

          <DynamicTestimonialSection />
          <Newsletter />
          <Footer />
        </>
      )}

      <MobileBottomNav />
      <ScrollToTop />
    </>
  );
};

export default Index;