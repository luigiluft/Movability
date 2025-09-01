import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Gift, Shield } from "lucide-react";
import { useCMSContent } from "@/hooks/useCMSContent";

const Newsletter = () => {
  const { getContent, loading } = useCMSContent('newsletter');

  if (loading) {
    return (
      <section className="relative bg-gradient-to-br from-muted/50 via-muted/30 to-background border-t py-20">
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded-lg w-64 mx-auto"></div>
            <div className="h-4 bg-muted rounded w-96 mx-auto"></div>
            <div className="h-12 bg-muted rounded-lg w-80 mx-auto"></div>
          </div>
        </div>
      </section>
    );
  }

  const title = getContent('title', 'Junte-se ao Clube');
  const subtitle = getContent('subtitle', 'Ofertas exclusivas, novidades em primeira mão e conteúdo premium alimentando sua paixão.');
  const buttonText = getContent('button_text', 'Inscrever-se');

  return (
    <section className="relative bg-gradient-to-br from-muted/50 via-muted/30 to-background border-t py-20 overflow-hidden">
      {/* Subtle Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5"></div>
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-2xl animate-pulse" style={{animationDelay: '2s'}}></div>
      
      <div className="relative z-10 max-w-4xl mx-auto px-6">
        {/* Centered Content Grid */}
        <div className="grid grid-cols-1 gap-8 text-center">
          {/* Icon Badge */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-6 py-3">
              <Gift className="w-5 h-5 text-primary" />
              <span className="font-medium text-primary">Clube Exclusivo de Ciclistas</span>
            </div>
          </div>
          
          {/* Typography Section */}
          <div className="space-y-4">
            <h2 className="text-4xl lg:text-5xl font-bold text-foreground">
              {title}
            </h2>
            <div className="max-w-2xl mx-auto space-y-3">
              <p className="text-lg text-muted-foreground">
                {subtitle}
              </p>
              <p className="font-semibold text-primary">
                Sem spam, apenas BIKES!
              </p>
            </div>
          </div>
          
          {/* Form Section */}
          <div className="max-w-md mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input 
                  placeholder="Digite seu melhor email"
                  className="h-12 pl-12 bg-background border-border text-foreground placeholder:text-muted-foreground rounded-lg focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-lg transition-all duration-300 hover:shadow-lg">
                {buttonText}
              </Button>
            </div>
            
            {/* Privacy Notice */}
            <div className="flex items-start gap-3 text-sm text-left">
              <Checkbox 
                id="privacy" 
                className="border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground mt-0.5" 
              />
              <label htmlFor="privacy" className="text-muted-foreground">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="font-medium text-foreground">Política de Privacidade</span>
                </div>
                Concordo em receber emails de marketing e ofertas especiais. Seus dados estão seguros conosco.
              </label>
            </div>
          </div>
          
          {/* Trust Badges */}
          <div className="flex items-center justify-center gap-8 pt-6 border-t border-border">
            <div className="text-center">
              <div className="font-bold text-2xl text-primary">50k+</div>
              <div className="text-xs text-muted-foreground">Inscritos</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-2xl text-primary">98%</div>
              <div className="text-xs text-muted-foreground">Satisfação</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-2xl text-primary">0</div>
              <div className="text-xs text-muted-foreground">Spam</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;