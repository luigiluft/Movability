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
import { SyncTrigger } from "@/components/SyncTrigger";
import { CategoryNav } from "@/components/CategoryNav";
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
    selectedCategory,
    handleCategoryChange,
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

  // Fallback products when database is empty
  const featuredBikes = [
    {
      id: 'fallback-1',
      image: bikeCard1,
      title: "Bianchi Oltre XR4",
      description: "Aerodinâmica de elite com quadro de carbono italiano premium",
      price: 28999,
      originalPrice: 32999,
      discount: 12,
      category: "Speed",
      isNew: true,
      rating: 4.8,
      reviews: 127,
      inStock: true,
      stockCount: 3
    },
    {
      id: 'fallback-2',
      image: bikeCard2,
      title: "Scott Addict RC Ultimate",
      description: "Bike de escalada ultra-leve com tecnologia suíça avançada",
      price: 25999,
      originalPrice: 29999,
      discount: 13,
      category: "Speed",
      isHotDeal: true,
      rating: 4.9,
      reviews: 89,
      inStock: true,
      stockCount: 1
    },
    {
      id: 'fallback-3',
      image: bikeCard3,
      title: "Pinarello Dogma F12",
      description: "A lenda do Tour de France com geometria perfeita",
      price: 35999,
      category: "Speed",
      isNew: true,
      rating: 5.0,
      reviews: 203,
      inStock: true,
      stockCount: 2
    }
  ];

  const topBrands = [
    { name: "BMC", logo: bmcLogo },
    { name: "Bianchi", logo: bianchiLogo },
    { name: "Wilier", logo: wilierLogo },
    { name: "Pinarello", logo: pinarelloLogo },
    { name: "Scott", logo: scottLogo },
    { name: "Giant", logo: giantLogo }
  ];

  // Use formatted products if available, otherwise fallback
  const displayProducts = formattedProducts.length > 0 ? formattedProducts : featuredBikes;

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

            {/* Category Navigation */}
            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="flex-1">
                <CategoryNav 
                  selectedCategory={selectedCategory}
                  onCategoryChange={handleCategoryChange}
                  productCount={productCount}
                />
              </div>
              {/* Add sync trigger for debugging */}
              {formattedProducts.length === 0 && (
                <div className="flex-shrink-0">
                  <SyncTrigger />
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))
              ) : displayProducts.length > 0 ? (
                displayProducts.slice(0, 6).map((bike, index) => (
                  <ProductCard key={index} {...bike} />
                ))
              ) : (
                <div className="col-span-full text-center py-8">
                  <p className="text-muted-foreground">Nenhum produto encontrado nesta categoria.</p>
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
              ) : (
                (() => {
                  const hotDeals = displayProducts.filter(p => p.isHotDeal || (p.originalPrice && p.discount && p.discount > 10));
                  return hotDeals.length > 0 ? (
                    hotDeals.slice(0, 3).map((bike, index) => (
                      <ProductCard key={`hot-deal-${bike.id || index}`} {...bike} />
                    ))
                  ) : (
                    displayProducts.slice(0, 3).map((bike, index) => (
                      <ProductCard key={`fallback-${bike.id || index}`} {...bike} />
                    ))
                  );
                })()
              )}
            </div>
          </div>
        </section>


      {/* Used Bikes Section - Seminova Collection */}
      <section className="py-16 bg-muted/30" aria-labelledby="used-bikes-heading">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 id="used-bikes-heading" className="text-3xl font-bold">Coleção Seminova</h2>
            <Button 
              variant="ghost" 
              className="text-primary font-semibold hover:text-primary/80"
              aria-label="Ver toda coleção seminova"
            >
              Ver Todas →
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Seminova Bike Cards */}
            <div className="bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="relative h-48">
                <img src={bikeCard1} alt="Pinarello Dogma F10 Seminova" className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4">
                  <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm font-medium">
                    Seminova
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">Pinarello Dogma F10</h3>
                <p className="text-muted-foreground text-sm mb-3">Excelente estado, revisada, com nota fiscal</p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-primary">R$ 18.999</span>
                    <span className="text-sm text-muted-foreground line-through ml-2">R$ 25.999</span>
                  </div>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">-27%</span>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="relative h-48">
                <img src={bikeCard3} alt="Bianchi Oltre XR4 Seminova" className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4">
                  <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm font-medium">
                    Seminova
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">Bianchi Oltre XR4</h3>
                <p className="text-muted-foreground text-sm mb-3">Como nova, apenas 500km rodados</p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-primary">R$ 22.999</span>
                    <span className="text-sm text-muted-foreground line-through ml-2">R$ 32.999</span>
                  </div>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">-30%</span>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="relative h-48">
                <img src={bikeCard2} alt="Giant TCR Advanced Seminova" className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4">
                  <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm font-medium">
                    Seminova
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">Giant TCR Advanced</h3>
                <p className="text-muted-foreground text-sm mb-3">Estado impecável, pouquíssimo uso</p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-primary">R$ 15.999</span>
                    <span className="text-sm text-muted-foreground line-through ml-2">R$ 21.999</span>
                  </div>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">-27%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Used Bikes Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-card rounded-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Revisão Completa</h3>
              <p className="text-muted-foreground text-sm">Todas as bikes passam por inspeção técnica de 67 pontos</p>
            </div>
            
            <div className="text-center p-6 bg-card rounded-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Garantia de 6 Meses</h3>
              <p className="text-muted-foreground text-sm">Confiança total com garantia estendida</p>
            </div>
            
            <div className="text-center p-6 bg-card rounded-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="font-bold mb-2">Parcelamento</h3>
              <p className="text-muted-foreground text-sm">Até 12x sem juros no cartão</p>
            </div>
          </div>
        </div>
      </section>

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