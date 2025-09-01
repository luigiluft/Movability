import { useCMSContent } from "@/hooks/useCMSContent";

const DynamicTestimonialSection = () => {
  const { getContent, loading } = useCMSContent('testimonial_press');

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto animate-pulse">
            <div className="h-4 bg-muted rounded w-32 mx-auto mb-6"></div>
            <div className="h-8 bg-muted rounded w-96 mx-auto mb-4"></div>
            <div className="h-8 bg-muted rounded w-80 mx-auto mb-8"></div>
            <div className="h-4 bg-muted rounded w-24 mx-auto"></div>
          </div>
        </div>
      </section>
    );
  }

  const sectionLabel = getContent('section_label', 'NA IMPRENSA');
  const quote = getContent('quote', 'Para dar confiança aos compradores, a Barcellos também inspeciona, testa e autentica cada bike que passa por aqui. No "Programa de Certificação" do site, um mecânico do WorldTour examina cada bicicleta.');
  const source = getContent('source', 'Bikerumor.com');

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <p className="text-sm uppercase tracking-wide text-muted-foreground mb-6">
            {sectionLabel}
          </p>
          <blockquote className="text-2xl md:text-3xl font-medium leading-relaxed mb-8">
            "{quote}"
          </blockquote>
          <cite className="text-muted-foreground">— {source}</cite>
        </div>
      </div>
    </section>
  );
};

export default DynamicTestimonialSection;