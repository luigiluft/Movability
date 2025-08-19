import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Gift, Shield } from "lucide-react";

const Newsletter = () => {
  return (
    <section className="relative bg-gradient-to-br from-primary via-primary-muted to-bike-blue text-white py-24 overflow-hidden">
      {/* Premium Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/10"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-bike-purple/20 rounded-full blur-3xl animate-float"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-bike-gold/10 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
      
      <div className="relative z-10 container mx-auto px-6 text-center">
        {/* Premium Icon Badge */}
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-3 mb-8 animate-pulse-glow">
          <Gift className="w-5 h-5 text-bike-gold" />
          <span className="font-medium">Clube Exclusivo de Ciclistas</span>
        </div>
        
        {/* Premium Typography */}
        <h2 className="text-5xl lg:text-6xl font-black mb-6 bg-gradient-to-r from-white via-white to-white/90 bg-clip-text text-transparent leading-tight">
          Junte-se ao Clube
        </h2>
        <p className="text-xl lg:text-2xl mb-12 opacity-95 max-w-3xl mx-auto font-light leading-relaxed">
          Ofertas exclusivas, novidades em primeira mão e conteúdo premium alimentando sua paixão. 
          <span className="block mt-2 font-semibold text-bike-gold">Sem spam, apenas BIKES!</span>
        </p>
        
        {/* Premium Newsletter Form */}
        <div className="max-w-lg mx-auto">
          <div className="relative mb-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/60" />
                <Input 
                  placeholder="Digite seu melhor email"
                  className="h-14 pl-12 pr-4 bg-white/10 backdrop-blur-md border-2 border-white/20 text-white placeholder:text-white/70 text-lg rounded-full focus:border-white/40 transition-all duration-300"
                />
              </div>
              <Button className="h-14 px-8 bg-white text-primary hover:bg-white/95 font-semibold text-lg rounded-full shadow-glow hover:shadow-glow-hover transition-all duration-300 hover:scale-105">
                Inscrever-se
              </Button>
            </div>
          </div>
          
          {/* Premium Privacy Notice */}
          <div className="flex items-start gap-3 text-sm opacity-90 max-w-md mx-auto">
            <Checkbox 
              id="privacy" 
              className="border-white/40 data-[state=checked]:bg-white data-[state=checked]:text-primary mt-0.5" 
            />
            <label htmlFor="privacy" className="leading-relaxed text-left">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-4 h-4 text-bike-gold" />
                <span className="font-medium">Política de Privacidade</span>
              </div>
              Concordo em receber emails de marketing e ofertas especiais. Seus dados estão seguros conosco.
            </label>
          </div>
          
          {/* Trust Badges */}
          <div className="flex items-center justify-center gap-6 mt-8 pt-6 border-t border-white/20">
            <div className="text-center">
              <div className="font-bold text-lg">50k+</div>
              <div className="text-xs opacity-80">Inscritos</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-lg">98%</div>
              <div className="text-xs opacity-80">Satisfação</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-lg">0</div>
              <div className="text-xs opacity-80">Spam</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;