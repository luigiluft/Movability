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
import SyncDebugger from "@/components/SyncDebugger";

import { CollectionNav } from "@/components/CollectionNav";
import { SeminovasSection } from "@/components/SeminovasSection";
import { useProductFilter } from "@/hooks/useProductFilter";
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
import hotDealsPhoto from "@/assets/hot-deals-photo.jpg";
import servicesPhoto from "@/assets/services-photo.jpg";

const Index = () => {
  const {
    products,
    loading,
    selectedCollection,
    handleCollectionChange,
    productCount
  } = useProductFilter();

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
      isHotDeal: discountPercent && discountPercent > 15,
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
    { name: "Giant", logo: giantLogo }
  ];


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
      
      <div className="min-h-screen bg-background pb-16 lg:pb-0">
        <Header />
        <Hero />
        
        {/* Most Requested Section */}
        <section className="py-16" aria-labelledby="most-requested-heading">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 id="most-requested-heading" className="text-3xl font-bold">Mais Solicitados</h2>
              <Button 
                variant="ghost" 
                className="text-primary font-semibold hover:text-primary/80"
                aria-label="Ver todas as bikes mais solicitadas"
              >
                Ver Bikes Mais Solicitadas →
              </Button>
            </div>

            {/* Collection Navigation */}
            <div className="mb-6">
              <CollectionNav 
                selectedCollection={selectedCollection}
                onCollectionChange={handleCollectionChange}
                productCount={productCount}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <SkeletonCard key={index} />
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

        {/* Top Brands Section */}
        <section className="py-16 bg-secondary/30" aria-labelledby="top-brands-heading">
          <div className="container mx-auto px-4">
            <h2 id="top-brands-heading" className="text-3xl font-bold mb-8">Top Marcas</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {topBrands.map((brand, index) => (
                <BrandCard key={index} {...brand} />
              ))}
            </div>
          </div>
        </section>

        {/* Hot Deals Section */}
        <section className="py-16" aria-labelledby="hot-deals-heading">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 id="hot-deals-heading" className="text-3xl font-bold">Ofertas Quentes</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <SkeletonCard key={`hot-deal-${index}`} />
                ))
              ) : (() => {
                const hotDeals = formattedProducts.filter(p => p.isHotDeal || (p.originalPrice && p.discount && p.discount > 10));
                return hotDeals.length > 0 ? (
                  hotDeals.slice(0, 3).map((bike, index) => (
                    <ProductCard key={`hot-deal-${bike.id || index}`} {...bike} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <div className="max-w-md mx-auto">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Nenhuma oferta disponível</h3>
                      <p className="text-muted-foreground">
                        Não há produtos com desconto no momento.
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </section>


      {/* Used Bikes Section - Seminova Collection */}
      <SeminovasSection />

      {/* Sync Debugger - Temporary for testing */}
      <SyncDebugger />

      {/* Testimonial */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <p className="text-sm uppercase tracking-wide text-muted-foreground mb-6">NA IMPRENSA</p>
            <blockquote className="text-2xl md:text-3xl font-medium leading-relaxed mb-8">
              "Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No 'Programa de Certificação' do site, um mecânico do WorldTour examina cada bicicleta."
            </blockquote>
            <cite className="text-muted-foreground">— Bikerumor.com</cite>
          </div>
        </div>
      </section>

        <Newsletter />
        <Footer />
        
        {/* Mobile Bottom Navigation */}
        <MobileBottomNav activeTab="home" />
        
        {/* Scroll to Top */}
        <ScrollToTop />
      </div>
    </>
  );
};

export default Index;