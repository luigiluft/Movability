import { useState, useEffect } from "react";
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
import { useShopify } from "@/contexts/ShopifyContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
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
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const { loading: shopifyLoading } = useShopify();
  const { toast } = useToast();

  useEffect(() => {
    loadProducts();
  }, [shopifyLoading]);

  useEffect(() => {
    // Filter products when category or products change
    if (selectedCategory) {
      // Filter products based on selected category
      // Since we're working with collections in the database, we need to query products that belong to that collection
      loadProductsByCategory(selectedCategory);
    } else {
      setFilteredProducts(products);
    }
  }, [selectedCategory, products]);

  const loadProductsByCategory = async (categoryId: string) => {
    try {
      setLoading(true);
      
      // Query products that belong to the selected category
      // This would require a proper relationship between products and categories
      // For now, filter by product_type which maps to collections
      const { data: categoryProducts, error } = await supabase
        .from('products')
        .select(`
          *,
          categories!inner(shopify_collection_id, name)
        `)
        .eq('categories.shopify_collection_id', categoryId);

      if (error) {
        console.error('Error loading products by category:', error);
        // Fallback to local filtering
        const filtered = products.filter(product => 
          product.category?.includes(categoryId) || 
          product.tags?.includes(categoryId)
        );
        setFilteredProducts(filtered);
        return;
      }

      // Format the filtered products
      const formatted = formatProductsFromDatabase(categoryProducts || []);
      setFilteredProducts(formatted);
      
    } catch (error) {
      console.error('Failed to load products by category:', error);
      setFilteredProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const formatProductsFromDatabase = (rawProducts: any[]) => {
    return rawProducts.map(product => {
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
        id: product.id, // Use the product ID for routing
        variantId: product.default_variant_id, // Use variant ID for cart operations
        productId: product.id,
        shopifyId: product.shopify_id,
        image: firstImage,
        category: product.product_type || "Bicicletas",
        title: product.title,
        rating: 4.8,
        reviews: Math.floor(Math.random() * 50) + 10,
        originalPrice: comparePrice ? `R$ ${comparePrice.toFixed(2)}` : undefined,
        price: productPrice ? `R$ ${productPrice.toFixed(2)}` : "Consulte",
        discount: discountPercent,
        isNew: new Date(product.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        inStock: product.available !== false,
        hasPrice: productPrice !== null && productPrice !== undefined,
        isHotDeal: discountPercent && discountPercent > 15,
        tags: product.tags || [],
        vendor: product.vendor
      };
    });
  };

  const handleCategoryChange = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
  };

  const displayProducts = selectedCategory ? filteredProducts : products;

  const loadProducts = async () => {
    try {
      console.log('🔄 Loading products from enhanced database...');
      
      // First check if we have any products
      const { data: products, error } = await supabase
        .from('products')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('❌ Database error:', error);
        throw error;
      }

      console.log('📦 Enhanced products from database:', products);
      console.log(`📊 Found ${products?.length || 0} products in database`);

      if (!products || products.length === 0) {
        console.warn('⚠️ No products found in database. Using static fallback...');
        setProducts(featuredBikes);
        setLoading(false);
        return;
      }

      // Convert database products to component format with enhanced processing
      const formattedProducts = products
        .map(product => {
          console.log(`🔍 Enhanced processing product: ${product.title}`, {
            id: product.id,
            price: product.price,
            compare_at_price: product.compare_at_price,
            variants: Array.isArray(product.variants) ? product.variants.length : 0,
            images: Array.isArray(product.images) ? product.images.length : 0,
            available: product.available,
            tags: product.tags
          });

          // Enhanced image handling
          const productImages = Array.isArray(product.images) ? product.images : [];
          const firstImage = productImages.length > 0 && typeof productImages[0] === 'object' && productImages[0] !== null 
            ? (productImages[0] as any).src || bikeCard1 
            : bikeCard1;
          
          // Enhanced price handling
          const productPrice = product.price;
          const comparePrice = product.compare_at_price;

          console.log(`💰 Product ${product.title} - Price: ${productPrice}, Compare: ${comparePrice}`);

          // Calculate discount percentage
          const discountPercent = comparePrice && productPrice && comparePrice > productPrice
            ? Math.round(((comparePrice - productPrice) / comparePrice) * 100)
            : undefined;

          return {
            id: product.id, // Keep original product ID for routing
            variantId: product.default_variant_id, // Use variant ID for cart operations
            productId: product.id, // Keep original product ID for reference
            shopifyId: product.shopify_id,
            image: firstImage,
            category: product.product_type || "Bicicletas",
            title: product.title,
            rating: 4.8,
            reviews: Math.floor(Math.random() * 50) + 10,
            originalPrice: comparePrice ? `R$ ${comparePrice.toFixed(2)}` : undefined,
            price: productPrice ? `R$ ${productPrice.toFixed(2)}` : "Consulte",
            discount: discountPercent,
            isNew: new Date(product.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            inStock: product.available !== false,
            hasPrice: productPrice !== null && productPrice !== undefined,
            isHotDeal: discountPercent && discountPercent > 15,
            tags: product.tags || [],
            vendor: product.vendor
          };
        })
        .sort((a, b) => {
          // Enhanced sorting: prioritize hot deals, then products with prices, then by date
          if (a.isHotDeal && !b.isHotDeal) return -1;
          if (!a.isHotDeal && b.isHotDeal) return 1;
          if (a.hasPrice && !b.hasPrice) return -1;
          if (!a.hasPrice && b.hasPrice) return 1;
          return 0;
        });

      const productsWithPrices = formattedProducts.filter(p => p.hasPrice);
      const productsWithoutPrices = formattedProducts.filter(p => !p.hasPrice);
      const hotDealsCount = formattedProducts.filter(p => p.isHotDeal).length;

      console.log(`✅ Enhanced formatting complete:`);
      console.log(`  📦 Total products: ${formattedProducts.length}`);
      console.log(`  💰 With prices: ${productsWithPrices.length}`);
      console.log(`  🔥 Hot deals: ${hotDealsCount}`);
      console.log(`  ❌ Without prices: ${productsWithoutPrices.length}`);

      setProducts(formattedProducts);

    } catch (error) {
      console.error('💥 Error in enhanced product loading:', error);
      setProducts(featuredBikes);
    } finally {
      setLoading(false);
    }
  };
  const featuredBikes = [
    {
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

  const hotDeals = [
    {
      image: bikeCard1,
      title: "BMC Teammachine SLR01",
      description: "Bike WorldTour com desconto especial limitado",
      price: 22999,
      originalPrice: 27999,
      discount: 18,
      category: "Speed",
      isHotDeal: true,
      rating: 4.7,
      reviews: 156,
      inStock: true,
      stockCount: 2
    },
    {
      image: bikeCard2,
      title: "Wilier Cento10 Pro",
      description: "Aerodinâmica italiana com preço promocional",
      price: 19999,
      originalPrice: 24999,
      discount: 20,
      category: "Speed",
      isHotDeal: true,
      rating: 4.6,
      reviews: 98,
      inStock: true,
      stockCount: 1
    },
    {
      image: bikeCard3,
      title: "Giant TCR Advanced SL",
      description: "Performance comprovada com oferta especial",
      price: 16999,
      originalPrice: 21999,
      discount: 23,
      category: "Speed",
      isHotDeal: true,
      rating: 4.5,
      reviews: 134,
      inStock: false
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
            <div className="mb-6">
              <CategoryNav 
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategoryChange}
                productCount={displayProducts.length}
              />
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
              <Button 
                variant="ghost" 
                className="text-primary font-semibold hover:text-primary/80"
                aria-label="Ver todas as ofertas quentes"
              >
                Ver Ofertas Quentes →
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <SkeletonCard key={`hot-deal-${index}`} />
                ))
              ) : (
                products.slice(3, 6).map((bike, index) => (
                  <ProductCard key={index} {...bike} />
                ))
              )}
            </div>
          </div>
        </section>

        {/* Sync Trigger - Temporary for testing */}
        <section className="py-8 bg-muted/50">
          <div className="container mx-auto px-4">
            <SyncTrigger />
          </div>
        </section>

      {/* Feature Sections */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative h-64 rounded-lg overflow-hidden group cursor-pointer">
              <div className="absolute inset-0">
                <img src={teamBikesPhoto} alt="Bikes de Equipe" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40"></div>
              </div>
              <div className="relative z-10 h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Bikes de Equipe</h3>
                  <p className="opacity-90">Bikes autênticas do WorldTour das equipes profissionais.</p>
                </div>
              </div>
            </div>
            
            <div className="relative h-64 rounded-lg overflow-hidden group cursor-pointer">
              <div className="absolute inset-0">
                <img src={hotDealsPhoto} alt="Ofertas Quentes" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40"></div>
              </div>
              <div className="relative z-10 h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Ofertas Quentes</h3>
                  <p className="opacity-90">Descontos exclusivos em bikes premium</p>
                </div>
              </div>
            </div>
            
            <div className="relative h-64 rounded-lg overflow-hidden group cursor-pointer">
              <div className="absolute inset-0">
                <img src={servicesPhoto} alt="Serviços" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40"></div>
              </div>
              <div className="relative z-10 h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Serviços</h3>
                  <p className="opacity-90">Bike fit profissional e manutenção especializada</p>
                </div>
              </div>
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