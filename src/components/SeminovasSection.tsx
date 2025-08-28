import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import SkeletonCard from '@/components/SkeletonCard';
import { useSeminovasProducts } from '@/hooks/useSeminovasProducts';
import { SyncTrigger } from '@/components/SyncTrigger';
import bikeCard1 from "@/assets/bike-card-1.jpg";

export const SeminovasSection = () => {
  const { products, loading, error, count } = useSeminovasProducts();

  return (
    <section className="py-16 bg-muted/30" aria-labelledby="used-bikes-heading">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 id="used-bikes-heading" className="text-3xl font-bold">Coleção Seminova</h2>
          <div className="flex items-center gap-4">
            {count > 0 && (
              <Button 
                variant="ghost" 
                className="text-primary font-semibold hover:text-primary/80"
                aria-label="Ver toda coleção seminova"
              >
                Ver Todas ({count}) →
              </Button>
            )}
          </div>
        </div>
        
        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {loading ? (
            // Loading skeletons
            Array.from({ length: 3 }).map((_, index) => (
              <SkeletonCard key={`seminova-skeleton-${index}`} />
            ))
          ) : error ? (
            // Error state
            <div className="col-span-full text-center py-8">
              <p className="text-destructive mb-4">{error}</p>
              <SyncTrigger />
            </div>
          ) : products.length > 0 ? (
            // Display real products
            products.slice(0, 3).map((product) => (
              <div key={product.id} className="relative">
                <ProductCard {...product} />
                {/* Add Seminova badge overlay */}
                <div className="absolute top-4 left-4 z-10">
                  <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-sm font-medium">
                    Seminova
                  </span>
                </div>
              </div>
            ))
          ) : (
            // Empty state with sync option
            <div className="col-span-full text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">Nenhum produto seminova encontrado</h3>
                <p className="text-muted-foreground mb-6">
                  Sincronize os produtos do Shopify para carregar a coleção seminova.
                </p>
                <SyncTrigger />
              </div>
            </div>
          )}
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-card rounded-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-bold mb-2">Revisão Completa</h3>
            <p className="text-muted-foreground text-sm">Todas as bikes passam por inspeção técnica de 67 pontos</p>
          </div>
          
          <div className="text-center p-6 bg-card rounded-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="font-bold mb-2">Garantia de 6 Meses</h3>
            <p className="text-muted-foreground text-sm">Confiança total com garantia estendida</p>
          </div>
          
          <div className="text-center p-6 bg-card rounded-lg">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="font-bold mb-2">Parcelamento</h3>
            <p className="text-muted-foreground text-sm">Até 12x sem juros no cartão</p>
          </div>
        </div>
      </div>
    </section>
  );
};