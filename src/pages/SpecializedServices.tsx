import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, Settings, Zap, Heart } from "lucide-react";

const SpecializedServices = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('specialized_services');

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Serviços Especializados | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Oferecemos serviços técnicos especializados para sua bicicleta.')} />
        <meta property="og:title" content={getContent('page_title', 'Serviços Especializados | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/servicos-especializados`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Serviços <span className="text-gradient">Especializados</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Manutenção e personalização profissional para sua bike.')}
            </p>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Card>
              <CardHeader className="text-center">
                <Wrench className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('maintenance_title', 'Manutenção Completa')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('maintenance_description', 'Revisão geral com mecânicos certificados.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Settings className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('setup_title', 'Bike Fit')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('setup_description', 'Ajuste personalizado para máximo conforto.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Zap className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('upgrade_title', 'Upgrades')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('upgrade_description', 'Melhore o desempenho com componentes premium.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('care_title', 'Cuidados Especiais')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('care_description', 'Tratamento especializado para bikes de alta performance.')}
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="bg-card rounded-xl p-8 border border-border/50 mb-16">
            <h2 className="text-2xl font-bold mb-6">{getContent('services_title', 'Nossos Serviços')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-bold mb-4">{getContent('technical_title', 'Serviços Técnicos')}</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• {getContent('service1', 'Regulagem de freios e marchas')}</li>
                  <li>• {getContent('service2', 'Troca de cabos e conduites')}</li>
                  <li>• {getContent('service3', 'Centramento de rodas')}</li>
                  <li>• {getContent('service4', 'Lubrificação completa')}</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold mb-4">{getContent('custom_title', 'Personalização')}</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• {getContent('custom1', 'Montagem personalizada')}</li>
                  <li>• {getContent('custom2', 'Escolha de componentes')}</li>
                  <li>• {getContent('custom3', 'Pintura customizada')}</li>
                  <li>• {getContent('custom4', 'Acessórios exclusivos')}</li>
                </ul>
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

export default SpecializedServices;