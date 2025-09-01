import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Award, Users, Clock } from "lucide-react";

const WhyChooseUs = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('why_choose_us');

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Por que Escolher a Gente | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Descubra por que somos a melhor escolha para sua próxima bicicleta.')} />
        <meta property="og:title" content={getContent('page_title', 'Por que Escolher a Gente | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/por-que-escolher`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Por que <span className="text-gradient">Escolher a Gente</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Mais de 10 anos conectando pessoas ao mundo do ciclismo.')}
            </p>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Card>
              <CardHeader className="text-center">
                <Star className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('quality_title', 'Qualidade Garantida')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('quality_description', 'Produtos das melhores marcas mundiais.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Award className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('experience_title', 'Experiência')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('experience_description', 'Mais de uma década no mercado.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Users className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('community_title', 'Comunidade')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('community_description', 'Mais de 50 mil ciclistas satisfeitos.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Clock className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('support_title', 'Suporte Total')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('support_description', 'Atendimento especializado sempre.')}
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="grid md:grid-cols-2 gap-12 mb-16">
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">{getContent('benefits_title', 'Nossos Diferenciais')}</h2>
              <ul className="space-y-4 text-muted-foreground">
                <li className="flex items-start">
                  <span className="text-primary mr-2">✓</span>
                  {getContent('benefit1', 'Garantia estendida em todos os produtos')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">✓</span>
                  {getContent('benefit2', 'Frete grátis para todo Brasil')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">✓</span>
                  {getContent('benefit3', 'Oficina especializada própria')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">✓</span>
                  {getContent('benefit4', 'Consultoria personalizada gratuita')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">✓</span>
                  {getContent('benefit5', 'Programa de fidelidade exclusivo')}
                </li>
              </ul>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">{getContent('stats_title', 'Números que Impressionam')}</h2>
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{getContent('stat1_number', '10+')}</div>
                  <div className="text-sm text-muted-foreground">{getContent('stat1_label', 'Anos no Mercado')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{getContent('stat2_number', '50k+')}</div>
                  <div className="text-sm text-muted-foreground">{getContent('stat2_label', 'Clientes Atendidos')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{getContent('stat3_number', '98%')}</div>
                  <div className="text-sm text-muted-foreground">{getContent('stat3_label', 'Satisfação')}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{getContent('stat4_number', '1000+')}</div>
                  <div className="text-sm text-muted-foreground">{getContent('stat4_label', 'Produtos')}</div>
                </div>
              </div>
            </Card>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default WhyChooseUs;