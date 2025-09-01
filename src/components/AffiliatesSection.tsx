import { useCMSContent } from "@/hooks/useCMSContent";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";

const AffiliatesSection = () => {
  const { getContent, loading } = useCMSContent('affiliates');

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto animate-pulse">
            <div className="h-8 bg-muted rounded w-64 mx-auto mb-4"></div>
            <div className="space-y-2 mb-6">
              <div className="h-4 bg-muted rounded w-full"></div>
              <div className="h-4 bg-muted rounded w-3/4 mx-auto"></div>
            </div>
            <div className="h-10 bg-muted rounded w-32 mx-auto"></div>
          </div>
        </div>
      </section>
    );
  }

  const title = getContent('title', 'Programa de Afiliados');
  const description = getContent('description', 'Torne-se nosso parceiro e ganhe comissões vendendo nossas bicicletas premium. Junte-se ao nosso programa de afiliados e comece a lucrar hoje mesmo.');
  const buttonText = getContent('button_text', 'Saiba Mais');
  const buttonLink = getContent('button_link', '/afiliados');

  return (
    <section className="py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">{title}</h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            {description}
          </p>
          <Button asChild className="gap-2">
            <a href={buttonLink}>
              <Users className="w-4 h-4" />
              {buttonText}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default AffiliatesSection;