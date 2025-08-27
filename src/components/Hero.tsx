import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Play, ArrowRight, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import heroBike from "@/assets/hero-bike.jpg";

interface HeroSlide {
  id: string;
  image_url: string;
  title: string;
  subtitle: string | null;
  button_text: string | null;
  button_link: string | null;
  is_active: boolean;
  sort_order: number;
}

const Hero = () => {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    loadSlides();
  }, []);

  const loadSlides = async () => {
    try {
      const { data } = await supabase
        .from('hero_slides')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (data && data.length > 0) {
        setSlides(data);
      } else {
        // Fallback to default slide
        setSlides([{
          id: 'default',
          image_url: heroBike,
          title: 'Experiência Premium de Ciclismo',
          subtitle: 'Descubra bikes e equipamentos de nível profissional. Junte-se à elite do ciclismo com bikes autênticas das equipes do World Tour.',
          button_text: 'Comprar Agora',
          button_link: '/categoria/triathlon',
          is_active: true,
          sort_order: 0
        }]);
      }
    } catch (error) {
      console.error('Error loading hero slides:', error);
      // Use fallback data
      setSlides([{
        id: 'default',
        image_url: heroBike,
        title: 'Experiência Premium de Ciclismo',
        subtitle: 'Descubra bikes e equipamentos de nível profissional. Junte-se à elite do ciclismo com bikes autênticas das equipes do World Tour.',
        button_text: 'Comprar Agora',
        button_link: '/categoria/triathlon',
        is_active: true,
        sort_order: 0
      }]);
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  if (slides.length === 0) return null;

  const slide = slides[currentSlide];

  return (
    <section className="relative h-[700px] overflow-hidden bg-gradient-subtle">
      {/* Light Black Overlay */}
      <div className="absolute inset-0 bg-black/15 z-10"></div>
      <img 
        src={slide.image_url}
        alt={slide.title} 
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
                {slide.title}
              </h1>
              
              {slide.subtitle && (
                <p className="text-xl lg:text-2xl leading-relaxed text-white/90 max-w-xl font-light">
                  {slide.subtitle}
                </p>
              )}
            </div>
            
            {/* Clean Action Buttons */}
            {slide.button_text && (
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button 
                  size="lg" 
                  className="h-14 px-8 text-lg font-semibold bg-white text-primary hover:bg-white/95 transition-all duration-300 group"
                  onClick={() => slide.button_link && (window.location.href = slide.button_link)}
                >
                  <span>{slide.button_text}</span>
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
            )}
            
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
      {slides.length > 1 && (
        <>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={prevSlide}
            className="absolute left-8 top-1/2 transform -translate-y-1/2 z-40 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white transition-all duration-300"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={nextSlide}
            className="absolute right-8 top-1/2 transform -translate-y-1/2 z-40 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white transition-all duration-300"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
          
          {/* Slide Indicators */}
          <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-40 flex space-x-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide ? 'bg-white' : 'bg-white/30'
                }`}
              />
            ))}
          </div>
        </>
      )}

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