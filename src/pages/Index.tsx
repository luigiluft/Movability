import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import BrandCard from "@/components/BrandCard";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import bikeCard1 from "@/assets/bike-card-1.jpg";
import bikeCard2 from "@/assets/bike-card-2.jpg";
import bikeCard3 from "@/assets/bike-card-3.jpg";

const Index = () => {
  const featuredBikes = [
    {
      image: bikeCard1,
      title: "Trek Domane AL 2 Gen 4 2024",
      description: "Shimano Claris 8sp • Bontrager Paradigm SL",
      price: "€1,299.00",
      originalPrice: "€1,599.00",
      discount: "19%",
      category: "Road",
      isNew: true
    },
    {
      image: bikeCard2,
      title: "Specialized Tarmac SL7 Expert",
      description: "Shimano Ultegra Di2 12sp • Carbon Frame",
      price: "€4,999.00",
      category: "Road",
      isHotDeal: true
    },
    {
      image: bikeCard3,
      title: "Canyon Grail CF SL 8 2024",
      description: "SRAM Rival AXS • Premium Gravel Performance",
      price: "€3,299.00",
      originalPrice: "€3,799.00",
      discount: "13%",
      category: "Gravel",
      isNew: true
    }
  ];

  const hotDeals = [
    {
      image: bikeCard1,
      title: "Scott Foil RC 10 2024",
      description: "Shimano Ultegra Di2 12sp • Aero Performance",
      price: "€5,299.00",
      originalPrice: "€6,199.00",
      discount: "15%",
      category: "Road",
      isHotDeal: true
    },
    {
      image: bikeCard2,
      title: "Cannondale Topstone Carbon 4 2024",
      description: "Shimano GRX 400 2x10sp • Adventure Ready",
      price: "€2,199.00",
      originalPrice: "€2,599.00",
      discount: "15%",
      category: "Gravel",
      isHotDeal: true
    },
    {
      image: bikeCard3,
      title: "Trek Madone SL 6 Gen 7 2024",
      description: "Shimano 105 Di2 12sp • Aerodynamic Excellence",
      price: "€4,299.00",
      originalPrice: "€4,899.00",
      discount: "12%",
      category: "Road",
      isHotDeal: true
    }
  ];

  const topBrands = [
    { name: "Trek", logo: "", color: "#1e40af" },
    { name: "Specialized", logo: "", color: "#dc2626" },
    { name: "Cannondale", logo: "", color: "#16a34a" },
    { name: "Scott", logo: "", color: "#eab308" },
    { name: "Giant", logo: "", color: "#7c3aed" },
    { name: "Pinarello", logo: "", color: "#db2777" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      
      {/* Most Requested Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Most Requested</h2>
            <Button variant="ghost" className="text-bike-red">
              Shop Most Requested Bikes →
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredBikes.map((bike, index) => (
              <ProductCard key={index} {...bike} />
            ))}
          </div>
        </div>
      </section>

      {/* Top Brands Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Top Brands</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {topBrands.map((brand, index) => (
              <BrandCard key={index} {...brand} />
            ))}
          </div>
        </div>
      </section>

      {/* Hot Deals Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Hot Deals</h2>
            <Button variant="ghost" className="text-bike-red">
              Shop Hot Bike Deals →
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotDeals.map((bike, index) => (
              <ProductCard key={index} {...bike} />
            ))}
          </div>
        </div>
      </section>

      {/* Feature Sections */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative h-64 rounded-lg overflow-hidden group cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-r from-bike-blue to-bike-green"></div>
              <div className="relative z-10 h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Team Bikes</h3>
                  <p className="opacity-90">Authentic WorldTour race bikes from pro teams.</p>
                </div>
              </div>
            </div>
            
            <div className="relative h-64 rounded-lg overflow-hidden group cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-r from-bike-red to-bike-orange"></div>
              <div className="relative z-10 h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Hot Deals</h3>
                  <p className="opacity-90">Exclusive discounts on premium bikes</p>
                </div>
              </div>
            </div>
            
            <div className="relative h-64 rounded-lg overflow-hidden group cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-bike-blue"></div>
              <div className="relative z-10 h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Services</h3>
                  <p className="opacity-90">Professional bike fitting and maintenance</p>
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
            <p className="text-sm uppercase tracking-wide text-muted-foreground mb-6">ON THE PRESS</p>
            <blockquote className="text-2xl md:text-3xl font-medium leading-relaxed mb-8">
              "To give buyers confidence, Barcellos also inspects, tests, and authenticates each bike that comes through. In the site's 'Certification Program' a World Tour mechanic scours each bike."
            </blockquote>
            <cite className="text-muted-foreground">— Bikerumor.com</cite>
          </div>
        </div>
      </section>

      <Newsletter />
      <Footer />
    </div>
  );
};

export default Index;