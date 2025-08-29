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
  collection_id: string | null;
  is_active: boolean;
  sort_order: number;
}

interface Collection {
  id: string;
  name: string;
}
const Hero = () => {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [collections, setCollections] = useState<Collection[]>([]);
  useEffect(() => {
    loadSlides();
    loadCollections();
  }, []);
  const loadSlides = async () => {
    try {
      const {
        data
      } = await supabase.from('hero_slides').select('*').eq('is_active', true).order('sort_order', {
        ascending: true
      });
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
          collection_id: null,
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
        collection_id: null,
        is_active: true,
        sort_order: 0
      }]);
    }
  };

  const loadCollections = async () => {
    try {
      const { data } = await supabase
        .from('collections')
        .select('id, name')
        .order('name', { ascending: true });
      
      if (data) {
        setCollections(data);
      }
    } catch (error) {
      console.error('Error loading collections:', error);
    }
  };
  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % slides.length);
  };
  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
  };
  if (slides.length === 0) return null;
  const slide = slides[currentSlide];
  
  // Get collection info for the current slide
  const slideCollection = slide.collection_id 
    ? collections.find(c => c.id === slide.collection_id)
    : null;
  
  // Generate collection URL
  const getCollectionUrl = (collection: Collection) => {
    return `/categoria/${collection.name.toLowerCase().replace(/\s+/g, '-')}`;
  };
  return <section className="relative h-[500px] sm:h-[600px] lg:h-[700px] overflow-hidden bg-gradient-subtle">
      {/* Light Black Overlay */}
      <div className="absolute inset-0 bg-black/15 z-10"></div>
      
      {/* Dynamic Media Background */}
      {slide.image_url.endsWith('.mp4') ? <video src={slide.image_url} className="absolute inset-0 w-full h-full object-cover object-center" autoPlay muted loop playsInline onError={e => {
      console.error('Video loading error:', e);
      // Fallback to show nothing rather than broken video
      e.currentTarget.style.display = 'none';
    }} /> : <img src={slide.image_url} alt={slide.title} className="absolute inset-0 w-full h-full object-cover object-center" onError={e => {
      console.error('Image loading error:', e);
      // Fallback to show nothing rather than broken image
      e.currentTarget.style.display = 'none';
    }} />}
      
      {/* Premium Content Container */}
      <div className="relative z-30 h-full flex items-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-white space-y-4 sm:space-y-6 lg:space-y-8">
            {/* Quality Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium">
              <Star className="w-3 h-3 sm:w-4 sm:h-4 text-brand-accent fill-current" />
              <span className="hidden sm:inline">Equipamentos Profissionais World Tour</span>
              <span className="sm:hidden">World Tour</span>
            </div>
            
            {/* Fluid Typography */}
            <div className="space-y-3 sm:space-y-4 lg:space-y-6">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black leading-[0.9] text-white">
                {slide.title}
              </h1>
              
              {slide.subtitle && <p className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl leading-relaxed text-white/90 max-w-xl font-light line-clamp-3">
                  {slide.subtitle}
                </p>}
            </div>
            
            {/* Mobile-First Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4">
              {/* Primary CTA Button */}
              {slide.button_text && slide.button_link && (
                <Button 
                  size="lg" 
                  className="min-h-[48px] sm:h-14 px-6 sm:px-8 text-base sm:text-lg font-semibold bg-white text-primary hover:bg-white/95 transition-all duration-300 group touch-target" 
                  onClick={() => window.location.href = slide.button_link!}
                >
                  <span>{slide.button_text}</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              )}
              
              {/* Collection CTA Button */}
              {slideCollection ? (
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="min-h-[48px] sm:h-14 px-6 sm:px-8 text-base sm:text-lg font-semibold border-2 border-white/40 text-white bg-white/10 backdrop-blur-sm hover:bg-white hover:text-primary transition-all duration-300 group touch-target"
                  onClick={() => window.location.href = getCollectionUrl(slideCollection)}
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  Ver {slideCollection.name}
                </Button>
              ) : (
                // Fallback button when no collection is set but no primary button exists
                !slide.button_text && (
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="min-h-[48px] sm:h-14 px-6 sm:px-8 text-base sm:text-lg font-semibold border-2 border-white/40 text-white bg-white/10 backdrop-blur-sm hover:bg-white hover:text-primary transition-all duration-300 group touch-target"
                    onClick={() => window.location.href = '/categoria/triathlon'}
                  >
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    Ver Produtos
                  </Button>
                )
              )}
              
              {/* If no primary button and no collection, show primary as collection button */}
              {!slide.button_text && slideCollection && (
                <Button 
                  size="lg" 
                  className="min-h-[48px] sm:h-14 px-6 sm:px-8 text-base sm:text-lg font-semibold bg-white text-primary hover:bg-white/95 transition-all duration-300 group touch-target" 
                  onClick={() => window.location.href = getCollectionUrl(slideCollection)}
                >
                  <span>Ver {slideCollection.name}</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              )}
            </div>
            
            {/* Responsive Trust Indicators */}
            
          </div>
        </div>
      </div>

      {/* Mobile-Optimized Navigation Arrows */}
      {slides.length > 1 && <>
          <Button variant="ghost" size="icon" onClick={prevSlide} className="absolute left-2 sm:left-4 lg:left-8 top-1/2 transform -translate-y-1/2 z-40 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white transition-all duration-300 touch-target" aria-label="Slide anterior">
            <ChevronLeft className="h-4 w-4 sm:h-6 sm:w-6" />
          </Button>
          <Button variant="ghost" size="icon" onClick={nextSlide} className="absolute right-2 sm:right-4 lg:right-8 top-1/2 transform -translate-y-1/2 z-40 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 text-white transition-all duration-300 touch-target" aria-label="Próximo slide">
            <ChevronRight className="h-4 w-4 sm:h-6 sm:w-6" />
          </Button>
          
          {/* Mobile-Friendly Slide Indicators */}
          <div className="absolute bottom-12 sm:bottom-16 lg:bottom-20 left-1/2 transform -translate-x-1/2 z-40 flex space-x-2">
            {slides.map((_, index) => <button key={index} onClick={() => setCurrentSlide(index)} className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300 touch-target ${index === currentSlide ? 'bg-white' : 'bg-white/30'}`} aria-label={`Ir para slide ${index + 1}`} />)}
          </div>
        </>}

      {/* Mobile-Responsive Discount Badge */}
      <div className="absolute top-2 sm:top-4 lg:top-8 right-2 sm:right-4 lg:right-8 z-40 bg-brand-green text-white px-3 py-2 sm:px-4 sm:py-2 lg:px-6 lg:py-3 rounded-lg text-xs sm:text-sm font-semibold shadow-card border border-brand-green/20">
        <span className="hidden sm:inline">DESCONTO ESPECIAL</span>
        <span className="sm:hidden">DESCONTO</span>
      </div>
      
      {/* Mobile-Optimized Scroll Indicator */}
      <div className="absolute bottom-4 sm:bottom-6 lg:bottom-8 left-1/2 transform -translate-x-1/2 z-40 animate-bounce hidden sm:flex">
        
      </div>
    </section>;
};
export default Hero;