import { Helmet } from "react-helmet-async";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useCMSContent } from "@/hooks/useCMSContent";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mountain, Bike, Users, Zap } from "lucide-react";

const FindYourBike = () => {
  useScrollToTop();
  const { getContent } = useCMSContent('find_your_bike');

  const bikeTypes = [
    {
      title: getContent('mtb_title', 'Mountain Bike'),
      description: getContent('mtb_desc', 'Para trilhas e aventuras off-road'),
      icon: Mountain,
      features: [
        getContent('mtb_f1', 'Suspensão robusta'),
        getContent('mtb_f2', 'Pneus largos'),
        getContent('mtb_f3', 'Geometria específica')
      ],
      link: '/collection/mtb'
    },
    {
      title: getContent('speed_title', 'Speed/Road'),
      description: getContent('speed_desc', 'Velocidade e performance no asfalto'),
      icon: Bike,
      features: [
        getContent('speed_f1', 'Aerodinâmica'),
        getContent('speed_f2', 'Leveza extrema'),
        getContent('speed_f3', 'Pneus finos')
      ],
      link: '/collection/speed'
    },
    {
      title: getContent('urban_title', 'Urbana'),
      description: getContent('urban_desc', 'Conforto para o dia a dia'),
      icon: Users,
      features: [
        getContent('urban_f1', 'Posição confortável'),
        getContent('urban_f2', 'Praticidade'),
        getContent('urban_f3', 'Durabilidade')
      ],
      link: '/collection/urbana'
    },
    {
      title: getContent('ebike_title', 'E-Bike'),
      description: getContent('ebike_desc', 'Tecnologia elétrica para mais facilidade'),
      icon: Zap,
      features: [
        getContent('ebike_f1', 'Motor elétrico'),
        getContent('ebike_f2', 'Bateria de longa duração'),
        getContent('ebike_f3', 'Assistência inteligente')
      ],
      link: '/collection/e-bike'
    }
  ];

  return (
    <>
      <Helmet>
        <title>{getContent('page_title', 'Encontrar Sua Bike | Bike Store')}</title>
        <meta name="description" content={getContent('meta_description', 'Descubra qual é a bicicleta ideal para seu perfil e necessidades.')} />
        <meta property="og:title" content={getContent('page_title', 'Encontrar Sua Bike | Bike Store')} />
        <link rel="canonical" href={`${window.location.origin}/encontrar-sua-bike`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="container mx-auto px-4 py-8 mt-20">
          <section className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Encontrar Sua <span className="text-gradient">Bike</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {getContent('hero_subtitle', 'Descubra qual bicicleta combina perfeitamente com seu estilo de pedalada.')}
            </p>
          </section>

          <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {bikeTypes.map((type, index) => {
              const IconComponent = type.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-all hover:scale-105">
                  <CardHeader className="text-center">
                    <IconComponent className="w-12 h-12 text-primary mx-auto mb-4" />
                    <CardTitle>{type.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground mb-4">{type.description}</p>
                    <div className="space-y-2 mb-6">
                      {type.features.map((feature, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.location.href = type.link}
                    >
                      Ver Modelos
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </section>

          <section className="bg-gradient-subtle rounded-2xl p-8 mb-16">
            <h2 className="text-2xl font-bold mb-6 text-center">
              {getContent('quiz_title', 'Quiz: Qual Bike é Ideal para Você?')}
            </h2>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card className="p-6">
                <h3 className="font-bold mb-2">{getContent('question1', 'Onde você vai pedalar?')}</h3>
                <p className="text-muted-foreground text-sm">
                  {getContent('q1_options', 'Cidade, trilhas, estrada ou ciclovias?')}
                </p>
              </Card>
              <Card className="p-6">
                <h3 className="font-bold mb-2">{getContent('question2', 'Qual sua experiência?')}</h3>
                <p className="text-muted-foreground text-sm">
                  {getContent('q2_options', 'Iniciante, intermediário ou avançado?')}
                </p>
              </Card>
              <Card className="p-6">
                <h3 className="font-bold mb-2">{getContent('question3', 'Qual seu objetivo?')}</h3>
                <p className="text-muted-foreground text-sm">
                  {getContent('q3_options', 'Lazer, esporte, transporte ou aventura?')}
                </p>
              </Card>
            </div>
            <div className="text-center">
              <Button size="lg">
                {getContent('quiz_button', 'Fazer Quiz Interativo')}
              </Button>
            </div>
          </section>

          <section className="text-center">
            <h2 className="text-2xl font-bold mb-4">
              {getContent('help_title', 'Ainda em dúvida?')}
            </h2>
            <p className="text-muted-foreground mb-6">
              {getContent('help_subtitle', 'Nossa equipe especializada pode ajudar você a escolher a bike perfeita.')}
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Button size="lg">
                {getContent('contact_whatsapp', 'Falar no WhatsApp')}
              </Button>
              <Button variant="outline" size="lg">
                {getContent('contact_phone', 'Ligar Agora')}
              </Button>
            </div>
          </section>
        </main>

        <Footer />
        <MobileBottomNav />
      </div>
    </>
  );
};

export default FindYourBike;