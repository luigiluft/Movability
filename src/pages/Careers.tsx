import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Briefcase, Heart, TrendingUp } from "lucide-react";

const Careers = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('careers');

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Trabalhe Conosco | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Junte-se à nossa equipe e faça parte da maior loja de bikes do Brasil.')} />
        <meta property="og:title" content={getContent('page_title', 'Trabalhe Conosco | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/trabalhe-conosco`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Trabalhe <span className="text-gradient">Conosco</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Faça parte de uma equipe apaixonada por ciclismo e tecnologia.')}
            </p>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Card>
              <CardHeader className="text-center">
                <Users className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('team_title', 'Equipe Unida')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('team_description', 'Ambiente colaborativo e acolhedor.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <TrendingUp className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('growth_title', 'Crescimento')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('growth_description', 'Oportunidades de desenvolvimento profissional.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('passion_title', 'Paixão')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('passion_description', 'Trabalhamos com o que amamos.')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <Briefcase className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle>{getContent('benefits_title', 'Benefícios')}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  {getContent('benefits_description', 'Pacote completo de benefícios.')}
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="grid md:grid-cols-2 gap-12 mb-16">
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">{getContent('positions_title', 'Vagas Disponíveis')}</h2>
              <div className="space-y-4">
                <div className="border border-border/50 rounded-lg p-4">
                  <h3 className="font-bold">{getContent('job1_title', 'Mecânico de Bicicletas')}</h3>
                  <p className="text-muted-foreground text-sm">{getContent('job1_location', 'São Paulo - SP | Presencial')}</p>
                </div>
                <div className="border border-border/50 rounded-lg p-4">
                  <h3 className="font-bold">{getContent('job2_title', 'Vendedor Especializado')}</h3>
                  <p className="text-muted-foreground text-sm">{getContent('job2_location', 'São Paulo - SP | Presencial')}</p>
                </div>
                <div className="border border-border/50 rounded-lg p-4">
                  <h3 className="font-bold">{getContent('job3_title', 'Desenvolvedor Frontend')}</h3>
                  <p className="text-muted-foreground text-sm">{getContent('job3_location', 'Remoto')}</p>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">{getContent('culture_title', 'Nossa Cultura')}</h2>
              <ul className="space-y-4 text-muted-foreground">
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  {getContent('culture1', 'Flexibilidade e home office')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  {getContent('culture2', 'Plano de saúde e odontológico')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  {getContent('culture3', 'Vale refeição e transporte')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  {getContent('culture4', 'Desconto em produtos da loja')}
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  {getContent('culture5', 'Treinamentos e certificações')}
                </li>
              </ul>
            </Card>
          </section>

          <section className="bg-gradient-subtle rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">{getContent('cta_title', 'Interessado em se juntar a nós?')}</h2>
            <p className="text-muted-foreground mb-6">
              {getContent('cta_description', 'Envie seu currículo e venha pedallar conosco rumo ao sucesso!')}
            </p>
            <Button size="lg">
              {getContent('cta_button', 'Enviar Currículo')}
            </Button>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default Careers;