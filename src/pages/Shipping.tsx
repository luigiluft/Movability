import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, Package, MapPin, Clock } from "lucide-react";

const Shipping = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('shipping');

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Como Enviamos | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Saiba como fazemos a entrega segura dos seus produtos.')} />
        <meta property="og:title" content={getContent('page_title', 'Como Enviamos | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/como-enviamos`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Como <span className="text-gradient">Enviamos</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Entrega rápida e segura em todo o Brasil.')}
            </p>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Card>
              <CardHeader className="text-center">
                <Package className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('packaging_title', 'Embalagem Segura')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('packaging_description', 'Embalamos com cuidado para proteger sua bike.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Truck className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('transport_title', 'Transporte Especializado')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('transport_description', 'Parceiros especializados em transporte de bikes.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('tracking_title', 'Rastreamento')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('tracking_description', 'Acompanhe sua encomenda em tempo real.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Clock className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('timing_title', 'Prazos Confiáveis')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('timing_description', 'Entregamos no prazo prometido.')}
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="bg-card rounded-xl p-8 border border-border/50">
            <h2 className="text-2xl font-bold mb-6">{getContent('regions_title', 'Regiões e Prazos')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-bold mb-4">{getContent('southeast_title', 'Região Sudeste')}</h3>
                <p className="text-muted-foreground">
                  {getContent('southeast_description', '2-4 dias úteis | Frete grátis acima de R$ 300')}
                </p>
              </div>
              <div>
                <h3 className="font-bold mb-4">{getContent('brazil_title', 'Demais Regiões')}</h3>
                <p className="text-muted-foreground">
                  {getContent('brazil_description', '5-10 dias úteis | Frete grátis acima de R$ 500')}
                </p>
              </div>
            </div>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default Shipping;