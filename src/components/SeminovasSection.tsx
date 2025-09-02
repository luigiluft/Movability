import { Button } from '@/components/ui/button';
import ProductCarousel from '@/components/ProductCarousel';
import { useSeminovasProducts } from '@/hooks/useSeminovasProducts';
import { useCMSContent } from '@/hooks/useCMSContent';

export const SeminovasSection = () => {
  const { products, loading, error, count } = useSeminovasProducts();
  const { getSectionContent, loading: cmsLoading } = useCMSContent('seminovas');

  return (
    <section className="py-16 bg-muted/30" aria-labelledby="used-bikes-heading">
      <div className="container mx-auto px-4">
        <div className="relative flex items-center justify-end mb-8">
          <h2 id="used-bikes-heading" className="absolute left-1/2 transform -translate-x-1/2 text-3xl font-bold">
            {getSectionContent('seminovas', 'title', 'Coleção Seminova')}
          </h2>
          <div className="flex items-center gap-4">
            {count > 0 && (
              <Button 
                variant="ghost" 
                className="text-primary font-semibold hover:text-primary/80"
                aria-label="Ver toda coleção seminova"
              >
                {getSectionContent('seminovas', 'button_text', 'Ver Todas')} ({count}) →
              </Button>
            )}
          </div>
        </div>
        
        <ProductCarousel
          products={products}
          loading={loading}
          showPrices={true}
          showDiscount={true}
          autoplay={true}
          autoplayDelay={4500}
        />
      </div>
    </section>
  );
};