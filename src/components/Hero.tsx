import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Play, ArrowRight, Star } from "lucide-react";
import heroBike from "@/assets/hero-bike.jpg";

const Hero = () => {
  return (
    <section className="relative h-[700px] overflow-hidden bg-gradient-subtle">
      {/* Premium Background with Parallax Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/85 to-primary-muted/90 z-10"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent z-15"></div>
      <img 
        src={heroBike}
        alt="Professional cycling equipment" 
        className="absolute inset-0 w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-[3000ms] ease-out"
      />
      
      {/* Floating Elements */}
      <div className="absolute top-20 right-20 z-20 animate-float opacity-20">
        <div className="w-32 h-32 rounded-full bg-white/10 backdrop-blur-sm"></div>
      </div>
      <div className="absolute bottom-32 left-16 z-20 animate-float opacity-30" style={{animationDelay: '1s'}}>
        <div className="w-24 h-24 rounded-full bg-bike-blue/20 backdrop-blur-sm"></div>
      </div>
      
      {/* Premium Content Container */}
      <div className="relative z-30 h-full flex items-center">
        <div className="container mx-auto px-8">
          <div className="max-w-2xl text-white space-y-8">
            {/* Premium Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-sm font-medium">
              <Star className="w-4 h-4 text-bike-gold fill-current" />
              Equipamentos Profissionais World Tour
            </div>
            
            {/* Premium Typography */}
            <div className="space-y-6">
              <h1 className="text-6xl lg:text-7xl font-black leading-[0.9] bg-gradient-to-r from-white via-white to-white/80 bg-clip-text text-transparent">
                Experiência
                <span className="block text-bike-gold">Premium</span>
                <span className="block text-5xl lg:text-6xl font-bold">de Ciclismo</span>
              </h1>
              
              <p className="text-xl lg:text-2xl leading-relaxed opacity-95 max-w-xl font-light">
                Descubra bikes e equipamentos de nível profissional. Junte-se à elite do ciclismo com bikes autênticas das equipes do World Tour.
              </p>
            </div>
            
            {/* Premium Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                size="lg" 
                className="h-14 px-8 text-lg font-semibold bg-white text-primary hover:bg-white/95 transition-all duration-300 rounded-full shadow-glow hover:shadow-glow-hover group"
              >
                <span>Comprar Agora</span>
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="h-14 px-8 text-lg font-semibold border-2 border-white/30 text-white bg-white/10 backdrop-blur-md hover:bg-white hover:text-primary transition-all duration-300 rounded-full group"
              >
                <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                Ver Coleção
              </Button>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex items-center gap-6 pt-8 opacity-80">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-bike-gold fill-current" />
                  ))}
                </div>
                <span className="text-sm">5.0 (2,847 avaliações)</span>
              </div>
              <div className="text-sm">
                <span className="font-semibold">50k+</span> Clientes Satisfeitos
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Navigation Arrows */}
      <Button 
        variant="ghost" 
        size="icon"
        className="absolute left-8 top-1/2 transform -translate-y-1/2 z-40 h-12 w-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white transition-all duration-300 hover:scale-110"
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button 
        variant="ghost" 
        size="icon"
        className="absolute right-8 top-1/2 transform -translate-y-1/2 z-40 h-12 w-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white transition-all duration-300 hover:scale-110"
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Premium Discount Badge */}
      <div className="absolute top-8 right-8 z-40 bg-gradient-to-r from-bike-red to-bike-orange text-white px-6 py-3 rounded-full text-sm font-bold shadow-glow animate-pulse-glow">
        <div className="flex items-center gap-2">
          <span>🔥</span>
          <span>DESCONTO ESPECIAL</span>
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-40 animate-bounce">
        <div className="flex flex-col items-center text-white/60">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/60 rounded-full mt-2 animate-pulse"></div>
          </div>
          <span className="text-xs mt-2 font-medium">Scroll</span>
        </div>
      </div>
    </section>
  );
};

export default Hero;