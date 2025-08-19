import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import heroBike from "@/assets/hero-bike.jpg";

const Hero = () => {
  return (
    <section className="relative h-[600px] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-transparent z-10"></div>
      <img 
        src={heroBike}
        alt="Professional cycling equipment" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      <div className="relative z-20 h-full flex items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-xl text-white">
            <h1 className="text-5xl font-bold mb-6 leading-tight">
              Experiência Premium de Ciclismo
            </h1>
            <p className="text-xl mb-8 opacity-90">
              Descubra bikes e equipamentos de nível profissional. Junte-se à comunidade de ciclismo de elite com bikes autênticas do World Tour das equipes profissionais.
            </p>
            <div className="flex space-x-4">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90">
                Comprar Agora
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white bg-white/10 hover:bg-white hover:text-primary">
                Ver Coleção
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      <Button 
        variant="ghost" 
        size="icon"
        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 bg-white/20 hover:bg-white/30 text-white"
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button 
        variant="ghost" 
        size="icon"
        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 bg-white/20 hover:bg-white/30 text-white"
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Special discount badge */}
      <div className="absolute top-4 right-4 z-30 bg-bike-red text-white px-4 py-2 rounded-full text-sm font-medium">
        DESCONTO ESPECIAL
      </div>
    </section>
  );
};

export default Hero;