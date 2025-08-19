import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

const Newsletter = () => {
  return (
    <section className="bg-gradient-to-r from-primary to-bike-blue text-white py-20">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-4xl font-bold mb-4">Junte-se ao Clube</h2>
        <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
          Ofertas exclusivas, novidades e conteúdo alimentando sua paixão. Sem spam, apenas BIKES!
        </p>
        
        <div className="max-w-md mx-auto">
          <div className="flex gap-2 mb-4">
            <Input 
              placeholder="Email"
              className="bg-white/10 border-white/20 text-white placeholder:text-white/70"
            />
            <Button className="bg-white text-primary hover:bg-white/90">
              Inscrever-se
            </Button>
          </div>
          
          <div className="flex items-center justify-center space-x-2 text-sm">
            <Checkbox id="privacy" className="border-white/30" />
            <label htmlFor="privacy" className="opacity-90">
              Concordo em receber emails de marketing e ofertas especiais de acordo com a Política de Privacidade
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;