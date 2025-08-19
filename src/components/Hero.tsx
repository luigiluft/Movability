import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Play, ArrowRight, Star } from "lucide-react";
import heroBike from "@/assets/hero-bike.jpg";

const Hero = () => {
  return (
    <section className="relative h-[700px] overflow-hidden bg-gradient-subtle">
      {/* Clean Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/80 to-primary-muted/85 z-10"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent z-15"></div>
      <img 
        src={heroBike}
        alt="Professional cycling equipment" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      {/* Premium Content Container */}
      <div className="relative z-30 h-full flex items-center">
        <div className="container mx-auto px-8">
          <div className="max-w-2xl text-white space-y-8">
            {/* Quality Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-sm font-medium">
              <Star className="w-4 h-4 text-brand-accent fill-current" />
              Equipamentos Profissionais World Tour
            </div>
            
            {/* Clean Typography */}
            <div className="space-y-6">
              <h1 className="text-6xl lg:text-7xl font-black leading-[0.9] text-white">
                Experiência
                <span className="block text-brand-accent">Premium</span>
                <span className="block text-5xl lg:text-6xl font-bold">de Ciclismo</span>
              </h1>
              
              <p className="text-xl lg:text-2xl leading-relaxed text-white/90 max-w-xl font-light">
                Descubra bikes e equipamentos de nível profissional. Junte-se à elite do ciclismo com bikes autênticas das equipes do World Tour.
              </p>
            </div>
            
            {/* Clean Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                size="lg" 
                className="h-14 px-8 text-lg font-semibold bg-white text-primary hover:bg-white/95 transition-all duration-300 group"
              >
                <span>Comprar Agora</span>
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="h-14 px-8 text-lg font-semibold border-2 border-white/40 text-white bg-white/10 backdrop-blur-sm hover:bg-white hover:text-primary transition-all duration-300 group"
              >
                <Play className="w-5 h-5 mr-2" />
                Ver Coleção
              </Button>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex items-center gap-6 pt-8 text-white/80">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-brand-accent fill-current" />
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

      {/* Clean Navigation Arrows */}
      <Button 
        variant="ghost" 
        size="icon"
        className="absolute left-8 top-1/2 transform -translate-y-1/2 z-40 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white transition-all duration-300"
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button 
        variant="ghost" 
        size="icon"
        className="absolute right-8 top-1/2 transform -translate-y-1/2 z-40 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white transition-all duration-300"
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Sober Discount Badge */}
      <div className="absolute top-8 right-8 z-40 bg-brand-green text-white px-6 py-3 rounded-lg text-sm font-semibold shadow-card border border-brand-green/20">
        <span>DESCONTO ESPECIAL</span>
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