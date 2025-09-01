import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, CreditCard, Truck, CheckCircle } from "lucide-react";

const HowToBuy = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('how_to_buy');

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Como Comprar | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Aprenda como comprar na Bike Store de forma simples e segura.')} />
        <meta property="og:title" content={getContent('page_title', 'Como Comprar | Bike Store')} />
        <meta property="og:description" content={getContent('meta_description', 'Processo completo de compra')} />
        <link rel="canonical" href={`${window.location.origin}/como-comprar`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              {getContent('hero_title', 'Como Comprar')}
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Processo simples e seguro para adquirir sua nova bicicleta.')}
            </p>
          </section>

          <section className="mb-16">
            <div className="grid md:grid-cols-4 gap-8">
              <Card>
                <CardHeader className="text-center">
                  <ShoppingCart className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>{getContent('step1_title', '1. Escolha')}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground">
                    {getContent('step1_description', 'Navegue pelo catálogo e selecione seus produtos favoritos.')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="text-center">
                  <CreditCard className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>{getContent('step2_title', '2. Pagamento')}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground">
                    {getContent('step2_description', 'Escolha entre várias formas de pagamento seguras.')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="text-center">
                  <Truck className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>{getContent('step3_title', '3. Entrega')}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground">
                    {getContent('step3_description', 'Receba em casa ou retire em nossa loja física.')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="text-center">
                  <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>{getContent('step4_title', '4. Aproveite')}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground">
                    {getContent('step4_description', 'Sua bike está pronta para novas aventuras!')}
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="bg-gradient-subtle rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">{getContent('cta_title', 'Dúvidas sobre o processo?')}</h2>
            <p className="text-muted-foreground mb-6">
              {getContent('cta_description', 'Nossa equipe está pronta para ajudar em cada etapa.')}
            </p>
            <Badge variant="secondary">{getContent('support_info', 'Atendimento especializado')}</Badge>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default HowToBuy;